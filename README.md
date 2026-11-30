# 茉莉学堂

React + daisyUI 阅读界面，Fastify 同源服务，Node.js 内置 SQLite 和 Argon2id。需要 Node.js 24.7 或以上。

## 本地运行

```sh
npm ci
cp -n config/app.example.json config/app.local.json
chmod 600 config/app.local.json
npm run account -- create reader
npm run build
npm start
```

在终端为账号输入两次密码（至少 6 个字符，不回显）。无默认账号、无自助注册。打开 http://localhost:3000 。修改前端后重新构建；修改书籍、配置后重启服务。不要将仓库根目录、开发服务器、配置或数据库发布到公网。仅服务端提供的 dist 内容可公开访问。

## 配置与部署

唯一运行配置为 config/app.local.json（不进 Git）。路径相对项目根目录。server.origin 必须与浏览器实际来源完全相同；线上使用 HTTPS 反向代理，将该值设为公开 HTTPS 来源，保持后端监听回环地址。HTTPS 来源会启用 Secure Cookie。代理应允许流式响应且禁用响应缓冲。备份 SQLite 请使用 SQLite 在线备份或停服后完整备份 data/；数据库启用了 WAL。

ai.baseurl 为不含 /v1/messages 的 Anthropic 兼容服务根地址，ai.apikey 与 ai.modelname 只在服务端读取。未配置时书籍和笔记可用，助教不可用。配置后会向该供应商发送本章正文、问题、用户选择的引用及最近几轮上下文，不发送附件或其他人的笔记。服务端不保存问答，也不记录问答正文日志；供应商的留存策略独立于本项目。

## 管理账号

```sh
npm run account -- list
npm run account -- reset-password reader
npm run account -- disable reader
npm run account -- enable reader
```

重置密码或停用立即撤销所有会话；登出只撤销当前会话。已打开页面上的已读文字无法远程收回，但后续请求必须重新认证。

## 维护书籍

content/books/ 每本书一个目录；book.json 指定书名、简介、封面和有序章节清单。调整章节顺序或文件名时保留原 id；书 ID 和章 ID 不要重用。Markdown 首行是一级标题；其余为正文。附件以相对路径 assets/… 引用并由整本书共享。不得使用符号链接。添加或替换内容后重启。示例书籍仅作为内容，不含示例用户或笔记。

## 数据与检查

SQLite 只有 users、sessions、notes 三张业务表。所有笔记对登录成员公开，作者可以删除自己的笔记。章节版本变化后只按可唯一匹配的摘录和上下文重新定位，否则仅显示笔记卡片。AI 对话按账号、书籍和章节保存在当前浏览器的 localStorage；刷新或再次登录后可继续，不跨设备同步。在 AI 助教中点「清除记录」只会删除本章对话。使用共享浏览器时请留意本地记录不会因登出而删除。旧原型的数据不会导入真实账号。

运行 npm test 验证访问控制、双账号笔记、会话撤销及模拟上游流式协议；npm run build 验证前端。测试使用临时数据库，不使用真实 API 密钥。

