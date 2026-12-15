# 读 vllm-plugin-das：平台与运行时补丁

本讲要解决的问题：海光的 vLLM 插件是怎么组织的。

> 本讲在原站包含交互演示；此处保留完整讲解、代码与交互界面的静态截图。

第 154 讲讲了插件机制该长什么样，这一讲读一份真的。

> **注意**
>
> 读的是 `miniinfer/third_party/vllm-plugin-das`，提交 `81cbe8f`，Apache-2.0 许可，**只读不运行**。行号按这个提交。这个项目跟着 vLLM 的版本走，几个月后函数名和行号都可能变，但下面讲的几个结构变得很慢。

取下同样的代码：

```bash
cd miniinfer/third_party
git clone https://github.com/HYGON-AI/vllm-plugin-das && cd vllm-plugin-das && git checkout 81cbe8f
```

先看规模和结构：

*图 157-1 插件的规模、入口、补丁清单和平台声明（只读源码文本统计，提交 81cbe8f）。*

```text
vllm-plugin-das（提交 81cbe8f）：818 个源文件（.py .cu .cuh .cpp .h），255134 行（不算空行）
   115629  tests
    41325  vllm_hcu/model_executor
    36330  vllm_hcu/patch
    23517  vllm_hcu/v1
    15804  vllm_hcu/models
     7580  vllm_hcu/distributed
     3037  vllm_hcu/ops
     3013  tools
     2371  vllm_hcu/csrc
     1684  vllm_hcu/platforms
     1553  vllm_hcu/runtime_compat
      944  vllm_hcu
      891  examples
      634  vllm_hcu/utils
setup.py 里登记的入口：
  vllm.platform_plugins   hcu = vllm_hcu:hcu_platform_plugin
  vllm.general_plugins    hcu_model = vllm_hcu:hcu_platform_register_model
  vllm.general_plugins    hcu_ops = vllm_hcu:hcu_platform_register_ops
运行时补丁文件（vllm_hcu/patch/ 下以 patch_ 开头的文件）：platform/core_fix 24 个，platform/framework_opt 21 个，worker/core_fix 42 个，worker/framework_opt 35 个，worker/op_opt 73 个，共 195 个
整模块替换（module_exchange.py）：16 对，例如
  vllm.model_executor.layers.fused_moe.modular_kernel
    → vllm_hcu.model_executor.layers.fused_moe.modular_kernel
  vllm.model_executor.layers.linear
    → vllm_hcu.model_executor.layers.linear
  vllm.v1.attention.backends.mla.sparse_swa
    → vllm_hcu.v1.attention.backends.mla.sparse_swa
HCUPlatform.device_name = "hip"
HCUPlatform.device_type = "cuda"
HCUPlatform.dispatch_key = "CUDA"
HCUPlatform.dist_backend = "nccl"
HCUPlatform.device_control_env_var = "CUDA_VISIBLE_DEVICES"
supported_quantization：启用 23 种，注释掉 4 种（mxfp4、bitsandbytes、modelopt_fp4、gpt_oss_mxfp4）
源码里出现的架构代号：gfx928（2 处）、gfx936（10 处）、gfx938（87 处）、gfx950（6 处）
把线程组宽度写成 64 的地方：3 处
```

25 万行里，和“怎么接进引擎”直接相关的只有三处：三个 entry point（`vllm_hcu/__init__.py`，138 行）、平台类（`platforms/hcu.py`，1033 行）、补丁机制（`patch/`，195 个补丁文件加几个基础模块）。这一讲读这三处，第 158、159 讲读算子和后端。

## 三个入口，一条纪律：轻

`setup.py` 里登记的三个入口（上面统计的第二段）对应第 154 讲说的两类：一个平台插件（`hcu = vllm_hcu:hcu_platform_plugin`）、两个通用插件（注册模型、注册算子）。

**代码走读：`third_party/vllm-plugin-das/vllm_hcu/__init__.py`**

```python
from __future__ import annotations

import importlib
import threading

from vllm_hcu.lightop_env import configure_lightop_environment

configure_lightop_environment()

from vllm_hcu.compatibility import (
    VllmCompatibilityError,
    ensure_vllm_compatible,
)

_MODEL_REGISTRY_PATCH_ID = "plugin.general.model_registry"
_MODEL_REGISTRY_TARGETS = (
    "vllm.model_executor.models.registry.ModelRegistry",
    "vllm_hcu.models.register_model",
)
_OPS_REGISTRY_PATCH_ID = "plugin.general.ops_registry"
_OPS_REGISTRY_TARGETS = ("vllm_hcu.ops",)
_PLATFORM_CLASS_PATH = "vllm_hcu.platforms.hcu.HCUPlatform"
_PLATFORM_PLUGIN_LOCK = threading.RLock()
_PLATFORM_INIT_FAILURE: Exception | None = None

def _apply_platform_preserving_role() -> None:
    """Apply the platform phase without losing an already-known process role.

    The platform dispatcher performs best-effort role detection.  An
    ``EngineCoreProc``/Worker boundary is more authoritative, so preserve that
    process-local value across defensive plugin re-entry.
    """

    from vllm_hcu.patch import PATCH_REGISTRY, apply_platform_patches
    from vllm_hcu.patch.runtime_state import set_process_role

    role = PATCH_REGISTRY.process_role()
    apply_platform_patches()
    set_process_role(role)

def _prepare_general_plugin() -> None:
    _apply_platform_preserving_role()
    from vllm_hcu.patch.worker import prepare_worker_patches

    prepare_worker_patches()
```

**代码步骤**

1. **导入要足够轻**（第 14–26 行）

   模块顶层只做两件事：配置算子库的环境变量，导入兼容性检查。注意这里**没有 import torch，也没有 import vllm**。

   原因在文件开头的说明里：插件发现阶段只能“布置好回调”，不能把实现拽进来。如果这时候把 torch 和 vLLM 都导入了，后面的“整模块替换”就来不及安排——目标模块已经先被加载了（第 154 讲说的那条纪律）。

2. **保住进程角色**（第 41–54 行）

   补丁要按进程角色区分：引擎核心进程和 worker 进程需要的补丁不同。平台阶段的角色检测是“尽力而为”的，而真正权威的信息来自 worker 自己。所以这里的做法是：先记下已知的角色，打完补丁再把它写回去，避免被探测结果覆盖。

   这类细节在单进程的小引擎里不存在，但 vLLM 是多进程的（第 135 讲：API 服务器、引擎核心、worker 各一类进程），每个进程都要独立加载插件。

3. **两个阶段**（第 57–61 行）

   插件把补丁分成两个阶段：平台阶段（`apply_platform_patches`）和 worker 阶段（`prepare_worker_patches` / `apply_worker_patches`）。平台阶段在插件发现时做，worker 阶段在 worker 拿到反序列化后的配置时做——因为有些补丁要看配置才知道该不该打（开了哪个特性、用哪个后端）。

入口函数本身只有十几行，但处理了一个很具体的现实问题：

**代码走读：`third_party/vllm-plugin-das/vllm_hcu/__init__.py`**

```python
def _ensure_platform_plugin_ready() -> None:
    """Fail closed after a platform-initialization error was latched."""

    if _PLATFORM_INIT_FAILURE is None:
        return
    error = _PLATFORM_INIT_FAILURE
    if isinstance(error, VllmCompatibilityError):
        raise VllmCompatibilityError(
            "HCU platform compatibility initialization previously failed: "
            f"{error}"
        ) from error
    raise RuntimeError(
        "HCU platform patch initialization previously failed: "
        f"{type(error).__name__}: {error}"
    ) from error

def hcu_platform_plugin() -> str:
    """Arm platform patches and return the public vLLM platform class path."""

    global _PLATFORM_INIT_FAILURE
    with _PLATFORM_PLUGIN_LOCK:
        _ensure_platform_plugin_ready()
        try:
            ensure_vllm_compatible()
            _apply_platform_preserving_role()
        except Exception as exc:
            # The audited target vLLM invokes every platform plugin once inside a broad
            # exception-swallowing activation probe and invokes the selected
            # plugin a second time outside that probe.  Return the class path
            # once so HCU remains selected, then make the second invocation
            # (or direct class import) surface the latched compatibility error.
            _PLATFORM_INIT_FAILURE = exc
            return _PLATFORM_CLASS_PATH
        return _PLATFORM_CLASS_PATH
```

**代码步骤**

1. **失败要锁存**（第 64–78 行）

   如果平台初始化失败过一次，后面任何一次调用都直接把同一个错误抛出来，而不是重试。理由是补丁可能只打了一半——重试会在一个半残的注册表上继续操作，产生更难查的问题。第 154 讲说的“失败锁存”在代码里就是这几行。

2. **为什么失败时还返回类路径**（第 81–98 行）

   这段注释值得读两遍：被审计的那个 vLLM 版本会**调用每个平台插件两次**——第一次在一个会吞掉异常的探测里（用来决定选哪个平台），第二次在探测之外。

   于是插件的策略是：第一次即使检查失败也把类路径返回去，保证自己被选中；把错误锁存起来，等第二次调用（或者有人直接 import 这个类）时再抛出来。如果第一次就抛错，引擎会认为“这个平台不可用”，转而去用通用路径——那样问题会以一种更难理解的方式出现（模型跑在错误的后端上）。

   这是读插件代码最有价值的一类收获：**它暴露了上游的真实行为**，而这些行为在文档里通常没写。

## 平台类：七行声明替引擎回答七个问题

![一个硬件插件要实现哪些接口](assets/figures/157-0.png)

**代码走读：`third_party/vllm-plugin-das/vllm_hcu/platforms/hcu.py`**

```python
class HCUPlatform(Platform):
    #这个地方会管理custom_ops
    _enum = PlatformEnum.ROCM
    device_name: str = "hip"
    device_type: str = "cuda"
    dispatch_key: str = "CUDA"
    ray_device_key: str = "GPU"
    dist_backend: str = "nccl"
    device_control_env_var: str = "CUDA_VISIBLE_DEVICES"
    ray_noset_device_env_vars: list[str] = [
        "RAY_EXPERIMENTAL_NOSET_HIP_VISIBLE_DEVICES",
        "RAY_EXPERIMENTAL_NOSET_CUDA_VISIBLE_DEVICES",
        "RAY_EXPERIMENTAL_NOSET_ROCR_VISIBLE_DEVICES",
    ]
```

**代码步骤**

1. **设备身份**（第 231–239 行）

   七行声明，第 156 讲逐行解释过：平台枚举取 ROCM（白拿引擎里所有 ROCm 分支）、PyTorch 侧设备类型是 `cuda`、分发键是 `CUDA`、日志里叫 `hip`、Ray 的资源名是 `GPU`、分布式后端写 `nccl`（底下是 RCCL）、限制可见设备用 `CUDA_VISIBLE_DEVICES`。

   第 232 行还留着一句中文注释（“这个地方会管理 `custom_ops`”）——真实项目的代码不会处处精致，读源码时要习惯这种痕迹。

2. **Ray 的三个环境变量**（第 240–244 行）

   用 Ray 做分布式调度时，它会按自己的规则设置设备可见性环境变量。这里列出三个要让 Ray 不要动的变量名——HIP、CUDA、ROCR 三套命名都在，因为栈里不同层用的名字不同。这类“三套名字并存”是兼容路线的典型痕迹。

平台类的其余部分回答的是第 154 讲清单里的问题，挑几个和前面讲过的内容对得上的：

| 方法 | 它回答什么 | 对应的讲 |
| --- | --- | --- |
| `get_attn_backend_cls` / `get_valid_backends` | 用哪个注意力后端（一组候选 + 逐个校验 + 回退） | 150、159 |
| `get_device_communicator_cls` | 用哪个通信器 | 153 |
| `use_custom_allreduce` / `is_fully_connected` | 要不要开自定义 All-Reduce，拓扑是不是全连接 | 153 |
| `supported_quantization` / `verify_quantization` | 支持哪些量化方法，启动时怎么校验和改写 | 152、159 |
| `check_and_update_config` / `apply_config_platform_defaults` | 按硬件改配置，指定 worker 类，调自定义算子开关 | 154 |
| `update_block_size_for_backend` | 把 KV 块大小调到注意力后端支持的值 | 150 |
| `supports_fp8` | 这一代卡支不支持 FP8（实现里是“是不是 gfx938”） | 152 |
| `get_static_graph_wrapper_cls` | 图捕获用哪个包装器（直接复用 vLLM 的 CUDA Graph 包装器） | 145 |
| `get_current_memory_usage` / `get_device_total_memory` | 量显存，决定 KV 块数 | 129 |

`supports_fp8` 的实现只有一行：返回这块卡是不是 `gfx938`。这是第 152 讲那张“硬件 × 精度”表在代码里的样子——**精度支持是按架构代号判断的，不是按型号名字**。

## 运行时补丁：精确、幂等、失败锁存

插件的难点不在平台类，而在“怎么改上游的行为而不改上游的代码”。`patch/` 这 3.6 万行就是干这件事的。机制分三样。

**整模块替换**。当上游的某个模块被导入时，用插件里的同名实现替换它。统计里有 16 对，例如上游的 `vllm.model_executor.layers.linear` 换成 `vllm_hcu.model_executor.layers.linear`。文档里还给了使用约定：**调用方应该照常写 `vllm.*` 的导入路径**，由协调器在上游模块加载前解析到插件的实现——这样插件代码和上游代码长得一样，升级时好比对。

**导入后回调**。模块正常加载，加载完成后立刻调用插件的一个函数，由它替换模块里的某个函数或类方法。195 个补丁文件大多是这一类。

**配置改写**。平台类的 `check_and_update_config` 里直接改配置，不碰代码（第 154 讲说的第一选择）。

替换的入口是一个装在 `sys.meta_path` 上的查找器：

**代码走读：`third_party/vllm-plugin-das/vllm_hcu/patch/import_coordinator.py`**

```python
    def find_spec(
        self,
        fullname: str,
        path: object = None,
        target: ModuleType | None = None,
    ) -> importlib.machinery.ModuleSpec | None:
        # Import machinery calls this concurrently for unrelated modules.  The
        # exact dictionary lookup ensures ancestors and descendants are ignored.
        with self._lock:
            entries = [self._entries[key] for key in self._by_module.get(fullname, ())]
        if not entries:
            return None

        if target is not None:
            applied_entry = None
            for entry in entries:
                record = self._registry.get(entry.patch_id)
                if record is not None and record.status is PatchStatus.APPLIED:
                    applied_entry = entry
                    break
            if applied_entry is not None:
                entry = applied_entry
                message = (
                    f"reload of {fullname!r} is blocked because HCU patch "
                    f"{entry.patch_id!r} is already applied; reload could discard "
                    "a wrapper or register a custom op twice"
                )
                return importlib.util.spec_from_loader(
                    fullname,
                    _BlockedLoader(ModuleReloadBlockedError, message),
                    origin=f"vllm-hcu reload guard:{entry.patch_id}",
                )

        for entry in entries:
            record = self._registry.get(entry.patch_id)
            if record is not None and record.status is PatchStatus.APPLYING:
                # Most importantly, prevent a replacement factory from
                # recursively importing the canonical module and loading both
                # custom-op implementations in the same process.
                return importlib.util.spec_from_loader(
                    fullname,
                    _BlockedLoader(
                        LatchedPatchError,
                        f"re-entrant import of {fullname!r} blocked while HCU patch "
                        f"{entry.patch_id!r} is applying",
                    ),
                    origin=f"vllm-hcu applying patch:{entry.patch_id}",
                )

        for entry in entries:
            record = self._registry.get(entry.patch_id)
            if record is not None and record.status is PatchStatus.FAILED:
                # Do not silently fall back to the canonical implementation and
                # do not rerun a failed callback/replacement.
                return importlib.util.spec_from_loader(
                    fullname,
                    _BlockedLoader(
                        LatchedPatchError,
                        f"import blocked by failed HCU patch {entry.patch_id!r}: "
                        f"{record.failure_reason or 'unknown failure'}",
                    ),
                    origin=f"vllm-hcu failed patch:{entry.patch_id}",
                )

        replacement = self._active_replacement(entries)
        if replacement is not None:
            return importlib.util.spec_from_loader(
                fullname,
                _ReplacementLoader(self, fullname),
                origin=f"vllm-hcu replacement:{replacement.patch_id}",
            )

        if not any(
            self._is_armed(entry)
            for entry in entries
            if entry.action is ImportAction.CALLBACK
        ):
            return None
        spec = self._find_delegate_spec(fullname, path, target)
        if spec is None:
            return None
        spec.loader = _PostLoadLoader(self, fullname, spec.loader)
        return spec
```

**代码步骤**

1. **只拦精确的模块名**（第 340–345 行）

   第一件事就是精确查表：注册的是完整模块名，祖先和子孙模块一律不管。开头的文件说明里强调了这一点——旧的做法会替换 `builtins.__import__` 并扫描祖先名字，这个版本不这么干。

   为什么重要？按前缀匹配会误伤无关模块，而且会在一个还没完成初始化的模块上触发回调，产生极难复现的问题。

2. **已经打过补丁的模块禁止重载**（第 347–365 行）

   如果有人对一个已打补丁的模块调 `importlib.reload`，这里直接返回一个“专门用来抛错”的加载器。注释解释了原因：重放一个包装器通常不是幂等的，而重放一个注册自定义算子的模块可能是致命的（同一个算子注册两次）。

   正确的恢复方式是重启进程——这是明确的设计取舍，写在了模块开头。

3. **正在打补丁时禁止重入导入**（第 367–381 行）

   最常见的一种事故：替换模块的工厂函数在执行过程中又去导入了被替换的那个模块，于是两份实现同时被加载，两套自定义算子都注册上了。这里用“正在应用”这个状态把它挡住。

4. **失败过的补丁：拒绝导入，不悄悄回退**（第 383–396 行）

   如果某个补丁失败过，之后任何对这个模块的导入都被拒绝，而不是放行上游的原始实现。注释写得很直白：不要静默回退到官方实现，也不要重跑失败的回调。

   这是整套机制里最重要的一条设计。静默回退意味着服务会以“一半打了补丁、一半没打”的状态跑起来——而这种状态下的错误（算错、慢得莫名、偶发崩溃）比启动失败难查十倍。

5. **最后才是真正的替换或挂回调**（第 398–416 行）

   前面所有守卫都通过，才走到正常路径：有整模块替换就返回替换加载器；只有回调就借用上游的加载器，在它后面包一层，模块加载完成后触发回调。

补丁的**顺序**也是显式写出来的。平台阶段的分发器里有一个按顺序排列的适配器清单，注释解释了为什么顺序重要：如果某些目标模块在插件发现之前就被导入了，协调器会**按清单顺序立即应用**这些回调；而 KV 相关的适配必须排在 MoE 协调器包装之前，否则基类构造链看到的缓存尺寸就不对（`vllm_hcu/patch/platform/__init__.py` 的 `_ORDERED_FRAMEWORK_ADAPTERS`）。

这段代码还有一处值得学的做法：注册这一批替换时用了一个“注册批次”的上下文（`registration_batch`），注释说明了意图——第三方的导入只能发生在这一批开始之前或完整可见之后，**不能观察到中间状态**。

## 版本关卡在代码里的样子

第 156 讲讲过规则，这里看实现：

**代码走读：`third_party/vllm-plugin-das/vllm_hcu/compatibility.py`**

```python
def inspect_vllm_compatibility() -> VllmCompatibility:
    """Inspect the installed vLLM metadata without importing vLLM itself."""

    # Keep platform-plugin discovery importable under ``python -S``.  The
    # platform probe latches a missing runtime dependency before any patch
    # mutation, while normal compatibility checks still use packaging's full
    # PEP 440 parser.
    from packaging.version import InvalidVersion, Version

    try:
        expected = Version(__vllm_target_version__)
    except (InvalidVersion, TypeError) as exc:
        raise RuntimeError(
            "vllm_hcu.version.__vllm_target_version__ is invalid: "
            f"{exc}"
        ) from exc
    hcu_location = str(Path(__file__).resolve().parent)
    try:
        distribution = importlib_metadata.distribution("vllm")
    except importlib_metadata.PackageNotFoundError:
        return VllmCompatibility(
            expected_version=__vllm_target_version__,
            upstream_sha=__vllm_upstream_sha__,
            opendas_sha=__vllm_opendas_sha__,
            actual_version=None,
            vllm_location=None,
            vllm_hcu_version=__hcu_version__,
            vllm_hcu_location=hcu_location,
            compatible=False,
            reason="the vLLM distribution is not installed",
        )

    actual = distribution.version
    location = _distribution_location(distribution)
    try:
        parsed = Version(actual)
    except (InvalidVersion, TypeError) as exc:
        return VllmCompatibility(
            expected_version=__vllm_target_version__,
            upstream_sha=__vllm_upstream_sha__,
            opendas_sha=__vllm_opendas_sha__,
            actual_version=actual,
            vllm_location=location,
            vllm_hcu_version=__hcu_version__,
            vllm_hcu_location=hcu_location,
            compatible=False,
            reason=f"invalid vLLM distribution version: {exc}",
        )

    # A rolling vendor branch is compatible at the major.minor.patch release
    # line. Pre/dev/post and local build metadata retain provenance without
    # pinning the plugin to one OpenDAS wheel build.
    release_line = ".".join(str(component) for component in expected.release)
    compatible = (
        parsed.epoch == expected.epoch and parsed.release == expected.release
    )
    if compatible:
        reason = f"installed vLLM build matches supported release line {release_line}"
    else:
        reason = (
            "installed vLLM build does not match supported release line "
            f"{release_line}"
        )
    return VllmCompatibility(
        expected_version=__vllm_target_version__,
        upstream_sha=__vllm_upstream_sha__,
        opendas_sha=__vllm_opendas_sha__,
        actual_version=actual,
        vllm_location=location,
        vllm_hcu_version=__hcu_version__,
        vllm_hcu_location=hcu_location,
        compatible=compatible,
        reason=reason,
    )

def ensure_vllm_compatible() -> VllmCompatibility:
    """Return compatibility details or fail before runtime patch mutation."""

    result = inspect_vllm_compatibility()
    if not result.compatible:
        raise VllmCompatibilityError(
            f"vLLM compatibility check failed: {result.detail()}"
        )
    return result
```

**代码步骤**

1. **只读元数据，不导入 vLLM**（第 74–83 行）

   函数的文档字符串就说明了意图：检查已安装的 vLLM 元数据，而不导入它。导入会触发一长串副作用（注册算子、初始化平台），而这些副作用恰恰是我们想在检查通过之后才允许发生的。

   PEP 440 的解析器在函数内部才导入，注释给的理由是让插件发现阶段在 `python -S` 这类受限环境下也能 import。

2. **vLLM 没装：返回“不兼容”而不是抛错**（第 90–102 行）

   这一层只做观察，把结论（兼容与否、原因、双方的版本和安装位置）打包成一个只读的数据类返回。抛错的决定留给调用方。这种“观察和决策分开”的写法让同一套检查既能用在启动关卡，也能用在诊断工具里（`vllm-hcu-doctor`）。

3. **匹配到主次补丁这一级**（第 123–136 行）

   核心规则就两行：epoch 相同、release 元组（主、次、补丁）相同。注释说明了为什么放宽后缀：厂商分支是滚动的，预发布、开发版、本地构建后缀保留了来源信息，但不应该把插件钉在某一个 wheel 构建上。

4. **关卡：不兼容就抛错**（第 150–158 行）

   这就是“在任何补丁注册之前”的那道关卡。消息里带上完整的细节（期望版本、实际版本、上游提交、DAS 提交、两边的安装位置、原因），因为这类问题多半要靠日志远程排查。

## 这份代码里可以带走的四条

**一、入口要轻**。插件发现阶段不 import torch、不 import 引擎，否则后面的替换来不及安排。

**二、失败要响**。版本不符、补丁失败，都要明确失败并保留诊断状态，绝不静默回退到上游实现。半打补丁的状态比起不来更糟。

**三、替换要精确、幂等、可报告**。精确匹配模块名，每个补丁只应用一次并记录状态，提供一个报告接口（这个项目里是 `patch_report()`，能列出进程角色、目标符号、补丁状态、失败详情和特性开关）。

**四、把上游的真实行为写进注释**。那段“平台插件会被调用两次”的注释，价值比代码本身还高——它是别人调试了很久才得到的知识。

> **专栏**
>
> 对比一下第 17 篇的 nano-vllm：1195 行，没有任何这类机制，因为它只在一种硬件上跑、也不需要跟着别人的版本走。这套补丁机制的全部复杂度，都来自两个约束：**不能改上游**，和**上游在动**。做任何长期维护的适配层，这两条都会出现。

## 回顾

海光插件的接入面很小：三个 entry point、一个平台类、一套补丁机制。入口模块只有 138 行，顶层不导入 torch 和 vLLM，先布置好替换再让实现加载；入口函数会把失败锁存，而且在第一次调用时即使检查失败也返回类路径——因为被审计的那版 vLLM 会把平台插件调用两次，第一次在一个吞异常的探测里。平台类用七行声明回答设备身份（ROCM 枚举、`cuda` 设备、`CUDA` 分发键、`nccl` 后端），其余方法回答注意力后端、通信器、量化名单、显存、块大小、图包装器等问题，`supports_fp8` 的实现就是判断架构代号是不是 `gfx938`。补丁机制的四道守卫是这一讲的重点：只拦精确模块名、已打补丁的模块禁止重载、正在打补丁时禁止重入导入、失败过的补丁拒绝导入而不是静默回退；顺序和注册批次都显式写出来。版本关卡只读元数据、不导入 vLLM，匹配到主次补丁这一级，放宽预发布和本地构建后缀。

下一讲钻进算子：这块卡上 decode 的矩阵乘为什么要自己写 kernel，那个 $M\le64$ 的 kernel 是怎么写的。

---

来源：[第157讲 读 vllm-plugin-das：平台与运行时补丁](https://ai-infra-handbook.sunxiaohui2022.workers.dev/l/157/) · AI Infra Handbook · 中文原文整理，交互演示已静态截图。
