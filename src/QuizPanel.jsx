import React,{useId,useState} from 'react';
import {ChevronRight} from 'lucide-react';
import {modes,promptOf} from './quizState.js';

const labels={choice:'选择题',short:'问答题'};
const letter=i=>String.fromCharCode(65+i);

function ChoiceOptions({question,selected,onSelect,busy=false,render}){
  const name=useId(),review=!onSelect;
  return <fieldset className="grid min-w-0 gap-2" disabled={review||busy}><legend className="sr-only">{review?'正确选项已选中，仅供回看':'请选择一个答案'}</legend>
    {question.options.map((option,i)=><label key={i} className={'flex items-center gap-2 rounded-box border p-3 text-sm '+(review?'':'cursor-pointer ')+(selected===String(i)?'border-primary bg-primary/5':'border-base-300'+(review?'':' hover:bg-base-200'))}>
      <input type="radio" name={name} className="radio radio-sm radio-primary shrink-0 disabled:opacity-100" checked={selected===String(i)} readOnly={review} onChange={onSelect?()=>onSelect(String(i)):undefined}/>
      <span className="shrink-0 font-semibold">{letter(i)}.</span><span className="min-w-0 flex-1">{render(option)}</span>
    </label>)}
  </fieldset>;
}

function HistoryRow({entry,number,render}){
  const [open,setOpen]=useState(false),q=entry.question;
  return <details className="group min-w-0 rounded-box border border-base-300" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary className="flex min-w-0 cursor-pointer items-center gap-2 rounded-box px-3 py-2 text-sm hover:bg-base-200 focus-visible:outline-primary">
      <ChevronRight aria-hidden="true" size={14} className="shrink-0 group-open:rotate-90"/>
      <span className="shrink-0 tabular-nums">第 {number} 题</span><span className="min-w-0 flex-1 truncate" title={promptOf(entry)}>{promptOf(entry)}</span>
    </summary>
    {open&&<div className="space-y-3 border-t border-base-300 px-3 py-3 text-sm">
      {render(promptOf(entry))}
      {entry.legacy?<p className="text-xs text-base-content/65">旧版仅保存了题干，没有作答详情。</p>:<>
        {q.type==='choice'&&<ChoiceOptions question={q} selected={String(q.correct)} render={render}/>}
        <div className="rounded-box border border-base-300 bg-base-200/50 p-3">{render(entry.verdict.explanation)}</div>
      </>}
    </div>}
  </details>;
}

export default function QuizPanel({quiz,ready,render}){
  const {state,busy,error,warning,setMode,setDraft,next,submit}=quiz;
  const {mode,history}=state,cur=state.drafts[mode],q=cur?.question;
  return <div className="min-h-0 space-y-4 overflow-y-auto p-4">
      <div role="tablist" aria-label="测试题型" className="tabs tabs-box tabs-sm w-full">
        {modes.map((m,i)=><button type="button" role="tab" id={'quiz-tab-'+m} aria-controls="quiz-type-panel" aria-selected={m===mode} tabIndex={m===mode?0:-1} disabled={!!busy} className={'tab flex-1 '+(m===mode?'tab-active':'')} key={m} onClick={()=>setMode(m,ready)} onKeyDown={e=>{
          const n={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[e.key];
          if(n!==undefined){e.preventDefault();document.getElementById('quiz-tab-'+modes[n])?.focus();setMode(modes[n],ready)}
        }}>{labels[m]}</button>)}
      </div>
    {history.length>0&&<section aria-label="本章答题记录" className="min-w-0 space-y-2">{history.map((entry,i)=><HistoryRow key={i} entry={entry} number={i+1} render={render}/>)}</section>}
    <div role="tabpanel" id="quiz-type-panel" aria-labelledby={'quiz-tab-'+mode} className="space-y-4">
      {!ready&&<p role="status" className="text-sm text-base-content/70">尚未配置 AI，暂时无法作答新题。</p>}
      {(error||warning)&&<div className="alert alert-warning" role="alert">{[error,warning].filter(Boolean).join(' ')}</div>}
      {!q&&(busy==='generate'?<p role="status" className="flex items-center gap-2 text-sm"><span className="loading loading-dots loading-sm"/>正在准备第 {history.length+1} 题…</p>:<>
        <button className="btn btn-primary btn-sm w-full" disabled={!ready} onClick={next}>{error?'重新出题':history.length?'继续下一题':'开始测试'}</button>
      </>)}
      {q&&<form aria-label="当前作答题目" className="min-w-0 space-y-4 rounded-box border border-base-300 bg-base-100 p-3 sm:p-4" onSubmit={e=>{e.preventDefault();submit()}}>
        <div className="flex flex-wrap items-center gap-2 text-xs text-base-content/65"><span className="badge badge-primary badge-soft badge-sm">第 {history.length+1} 题</span>{labels[mode]}<span className="ms-auto">{busy==='grade'?'批改中':'正在作答'}</span></div>
        <div className="text-base">{render(q.prompt)}</div>
        {q.type==='choice'?<ChoiceOptions question={q} selected={cur.draft} onSelect={setDraft} busy={!!busy} render={render}/>:<textarea aria-label="你的答案" className="textarea w-full text-base" rows="3" maxLength={3000} disabled={!!busy} value={cur.draft} onChange={e=>setDraft(e.target.value)} placeholder="用自己的话回答…"/>}
        {cur.feedback&&<div role="status" className="rounded-box bg-warning/10 p-3 text-sm"><strong>上次回答不正确，请再试一次</strong>{render(cur.feedback.explanation)}</div>}
        <button className={'btn btn-primary btn-sm'+(q.type==='short'?' w-full':'')} disabled={!ready||!!busy||!cur.draft.trim()}>{busy==='grade'?'正在批改…':cur.feedback?'再次提交':'提交答案'}</button>
      </form>}
    </div>
  </div>;
}

