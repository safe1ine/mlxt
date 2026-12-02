import React,{useEffect,useState} from 'react';
import {Modal} from './shared';
import {api} from './api';
import {Render} from './Reader';
import {ChoiceOptions,HistoryRow} from './QuizPanel';
import {validQuestion} from '../shared/quiz.js';

function restore(key){
  const empty={history:[],current:null,selected:'',feedback:''};
  try{
    const raw=localStorage.getItem(key);if(!raw)return empty;
    const s=JSON.parse(raw),valid=e=>e?.question?.type==='choice'&&validQuestion(e.question)&&typeof e.chapter?.title==='string';
    if(!Array.isArray(s.history)||!s.history.every(e=>valid(e)&&e.verdict?.correct===true&&typeof e.verdict.explanation==='string')||(s.current!==null&&!valid(s.current))||typeof s.selected!=='string'||typeof s.feedback!=='string')throw Error();
    return s;
  }catch{return {...empty,warning:'无法读取此浏览器的测试记录。'}}
}

export default function BookQuiz({book,ready,close,userId}){
  const {id,chapters}=book;
  const key='mlxt.bookQuiz.v1:'+userId+':'+id;
  const [state,setState]=useState(()=>restore(key)),[attempt,retry]=useState(0);
  const {history,current,selected,feedback}=state;
  const [warning,setWarning]=useState(state.warning||''),[error,setError]=useState('');
  function save(next){
    setState(next);
    try{localStorage.setItem(key,JSON.stringify(next));setWarning('')}
    catch{setWarning('无法保存到此浏览器，关闭后可能丢失进度。')}
  }
  useEffect(()=>{
    if(current||!ready||!chapters.length)return;
    const ctrl=new AbortController();
    const chapter=chapters[Math.floor(Math.random()*chapters.length)];
    const previous=history.filter(item=>item.chapter.id===chapter.id).slice(-8).map(item=>item.question.prompt);
    async function load(){
      try{
        const path='/books/'+encodeURIComponent(id)+'/chapters/'+encodeURIComponent(chapter.id)+'/quiz';
        const question=await api(path,'POST',{action:'question',type:'choice',previous},ctrl.signal);
        if(!validQuestion(question)||question.type!=='choice')throw Error('题目格式无效，请重试');
        if(!ctrl.signal.aborted)save({history,current:{chapter:{id:chapter.id,title:chapter.title},question},selected:'',feedback:''});
      }catch(e){if(!ctrl.signal.aborted)setError(e.message||'出题失败，请重试')}
    }
    load();return ()=>ctrl.abort();
  },[id,chapters,ready,history,attempt,current]);
  const render=text=><Render text={text} book={id}/>;
  function submit(e){
    e.preventDefault();if(!current||selected==='')return;
    const {chapter,question}=current;
    const explanation=question.reasons[Number(selected)];
    if(Number(selected)!==question.correct){save({...state,feedback:explanation});return}
    save({history:[...history,{chapter,question,answer:selected,verdict:{correct:true,explanation}}],current:null,selected:'',feedback:''});
  }
  return <Modal title="参加测试" close={close} wide>
    {warning&&<p role="alert">{warning}</p>}
    {history.length>0&&<section aria-label="全书答题记录" className="space-y-2">{history.map((entry,i)=><HistoryRow key={i} entry={entry} number={i+1} render={render}/>)}</section>}
    {!ready?<p role="status">尚未配置 AI，暂时无法出题。</p>:error?<div className="space-y-2"><p role="alert">{error}</p><button className="btn btn-sm" onClick={()=>{setError('');retry(n=>n+1)}}>重新出题</button></div>:!current?<p role="status" className="flex items-center gap-2 text-sm"><span aria-hidden="true" className="loading loading-dots loading-sm motion-reduce:hidden"/>正在准备第 {history.length+1} 题…</p>:<form aria-label="当前作答题目" className="min-w-0 space-y-4 rounded-box border border-base-300 bg-base-100 p-3 sm:p-4" onSubmit={submit}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-base-content/65"><span className="badge badge-primary badge-soft badge-sm">第 {history.length+1} 题</span><span className="ms-auto">正在作答</span></div>
      {render(current.question.prompt)}
      <ChoiceOptions question={current.question} selected={selected} onSelect={value=>save({...state,selected:value})} render={render}/>
      {feedback&&<div role="status" className="rounded-box bg-warning/10 p-3"><strong>回答不正确，请再试一次</strong>{render(feedback)}</div>}
      <button className="btn btn-primary btn-sm w-full" disabled={selected===''}>{feedback?'再次提交':'提交答案'}</button>
    </form>}
  </Modal>;
}
