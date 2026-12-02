import React, { useEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserCircleIcon } from '@hugeicons/core-free-icons';
import { BookOpen, X, Trash2, ArrowUpRight } from 'lucide-react';
import {api} from './api';

export const go = path => { location.hash = path; };

export function Brand() {
  return <div className="flex items-center gap-3">
    <img src="/moli.webp" alt="" width="40" height="40" className="size-10 rounded-box"/>
    <strong className="text-lg">茉莉学堂</strong>
  </div>;
}
export function Modal({title, close, children, wide=false}) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el.showModal(); return () => el.close(); }, []);
  return <dialog className="modal" ref={ref} aria-label={title} onCancel={close}>
    <div className={'modal-box space-y-4'+(wide?' w-[calc(100%-2rem)] max-w-3xl':'')}>
      <header className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">{title}</h2>
        <button className="btn btn-sm btn-circle btn-ghost" aria-label="关闭" onClick={close}><X size={16}/></button></header>
      {children}
    </div>
    <form className="modal-backdrop" method="dialog" onSubmit={e=>{e.preventDefault();close()}}><button aria-label="关闭弹窗">关闭</button></form>
  </dialog>;
}
export function Empty({title,children,icon:Icon=BookOpen}) {
  return <div className="card card-dash bg-base-100"><div className="card-body items-center text-center">
    <Icon className="text-base-content/50" size={28}/><h3 className="card-title">{title}</h3><p>{children}</p>
  </div></div>;
}
export function Excerpt({children,preview=false,onLocate}) {
  const classes='border-s-2 border-primary ps-3 leading-relaxed break-words ';
  if(onLocate)return <button type="button" title="定位到原文" onClick={onLocate} className={classes+'w-full cursor-pointer bg-base-content/[0.03] text-start text-xs transition-colors hover:bg-base-content/10 focus-visible:outline-primary'}><span className="line-clamp-2 whitespace-pre-wrap">{children}</span></button>;
  return <blockquote className={classes+(preview?'line-clamp-2 whitespace-pre-wrap text-xs':'max-h-36 overflow-auto text-sm')}>{children}</blockquote>;
}
export function NoteCard({note,user,remove,source,tone,targetRef,onLocate,children}) {
  return <article ref={targetRef} tabIndex={-1} aria-current={targetRef?'true':undefined} className="card card-sm card-border overflow-hidden border-base-content/20 bg-base-100 outline-none">
    <header className="flex min-h-10 items-center gap-2 border-b border-base-content/10 bg-base-200 px-4 py-2"><HugeiconsIcon icon={UserCircleIcon} size={20} color={tone!==undefined?'var(--note-tone-'+tone+')':'currentColor'} className="shrink-0" aria-hidden="true"/><b className="min-w-0 truncate" title={note.author}>{note.author}</b>
      {user===note.user&&<button className="btn btn-xs btn-ghost btn-error ms-auto shrink-0" onClick={()=>remove(note.id)} aria-label="删除这条笔记"><Trash2 size={13}/>删除</button>}
    </header><div className="card-body">
    <Excerpt preview onLocate={()=>onLocate(note)}>{note.quote}</Excerpt><div className="min-w-0 text-base leading-relaxed">{children}</div>
    {source&&<a className="link link-primary text-xs" href={'#/book/'+note.book+'/'+note.ch}>{source}<ArrowUpRight className="inline" size={13}/></a>}
  </div></article>;
}
export function Login({choose}) {
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();if(busy)return;const data=new FormData(e.currentTarget);setBusy(true);setError('');try{choose(await api('/auth/login','POST',Object.fromEntries(data)))}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <main className="hero min-h-dvh bg-base-200"><form onSubmit={submit} className="card m-4 w-[min(26rem,92vw)] bg-base-100 shadow-sm"><div className="card-body gap-4"><div className="flex flex-col items-center gap-3 text-center"><img src="/moli.webp" alt="" width="80" height="80" className="size-20 rounded-box"/><h1 className="text-2xl font-bold">茉莉学堂</h1></div><label className="fieldset">账号<input className="input w-full" name="username" autoComplete="username" required autoFocus/></label><label className="fieldset">密码<input type="password" className="input w-full" name="password" autoComplete="current-password" required/></label>{error&&<p role="alert" className="text-error">{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy?'正在登录…':'登录'}</button></div></form></main>
}

