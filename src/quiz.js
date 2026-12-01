import {useEffect,useRef,useState} from 'react';
import {api} from './api';
import {validQuestion,validVerdict} from '../shared/quiz.js';
import {modes,restoreQuiz,withDraft,applyVerdict,promptOf} from './quizState.js';

// Reader 按账号和章节重新挂载；切换工具标签不会中断正在进行的测验。
export function useQuiz(path,user,isRead){
  const scope=user+':'+path,key='mlxt.quiz.v2:'+scope;
  const [initial]=useState(()=>restoreQuiz(key,'mlxt.quiz.v1:'+scope));
  const [state,setState]=useState(initial.state),[warning,setWarning]=useState(initial.warning||'');
  const [busy,setBusy]=useState(''),[error,setError]=useState('');
  const latest=useRef(state),pending=useRef(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function save(s){
    latest.current=s;setState(s);
    try{localStorage.setItem(key,JSON.stringify(s));setWarning('')}
    catch{setWarning('无法保存到此浏览器，刷新后可能丢失本次进度。')}
  }
  function setMode(mode,ready){
    const s=latest.current;
    if(pending.current||!modes.includes(mode)||mode===s.mode)return;
    setError('');save({...s,mode});
    if(ready&&!s.drafts[mode]&&(s.drafts[s.mode]||s.history.length))next();
  }
  function setDraft(draft){const s=latest.current,cur=s.drafts[s.mode];if(cur&&!pending.current)save(withDraft(s,{...cur,draft}))}
  async function run(stage,work){
    if(pending.current)return;
    const ctrl=new AbortController();pending.current=ctrl;setError('');setBusy(stage);
    try{await work(ctrl.signal)}catch(e){if(!ctrl.signal.aborted)setError(e.message||'请求失败，请重试')}
    finally{if(!ctrl.signal.aborted){pending.current=null;setBusy('')}}
  }
  async function generate(signal){
    const s=latest.current;
    const type=s.mode;
    const question=await api(path+'/quiz','POST',{action:'question',type,previous:s.history.slice(-8).map(promptOf)},signal);
    if(signal.aborted)return;
    if(!validQuestion(question)||question.type!==type)throw Error('题目格式无效，请重试');
    save(withDraft(s,{question,draft:''}));
  }
  function next(){const s=latest.current;if(!s.drafts[s.mode])return run('generate',generate)}
  function submit(){
    const s=latest.current,cur=s.drafts[s.mode];if(!cur||!cur.draft.trim())return;
    return run('grade',async signal=>{
      const q=cur.question;
      let verdict;
      if(q.type==='choice'){
        const i=Number(cur.draft);if(!Number.isInteger(i)||i<0||i>=q.options.length)throw Error('请选择一个选项');
        // 单选的标准答案和每个选项的解析都在出题时由 AI 给出。
        verdict={correct:i===q.correct,explanation:q.reasons[i]};
      }else verdict=await api(path+'/quiz','POST',{action:'grade',prompt:q.prompt,reference:q.reference,answer:cur.draft.trim()},signal);
      if(signal.aborted)return;
      if(!validVerdict(verdict))throw Error('未取得有效的批改结果，请重试');
      const updated=applyVerdict(s,verdict);save(updated);
      if(!verdict.correct||(!isRead&&updated.streak.length===5))return;
      setBusy('generate');await generate(signal);
    });
  }
  function resetStreak(){save({...latest.current,streak:[]})}
  return {state,resetStreak,busy,error,warning,setMode,setDraft,next,submit};
}

