import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, X, Globe2, LockKeyhole, Trash2, ArrowUpRight } from 'lucide-react';
import {api} from './api';

export const go = path => { location.hash = path; };

export function Brand() {
  return <div className="flex items-center gap-3">
    <img src="/moli.webp" alt="" width="40" height="40" className="size-10 rounded-box"/>
    <strong className="text-lg">醒学堂</strong>
  </div>;
}
export function Avatar({name}) {
  return <span className="avatar avatar-placeholder"><span className="w-8 rounded-full bg-secondary/15 text-secondary"><span>{name?.at(-1)}</span></span></span>;
}
export function Modal({title, close, children}) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el.showModal(); return () => el.close(); }, []);
  return <dialog className="modal" ref={ref} aria-label={title} onCancel={close}>
    <div className="modal-box space-y-4">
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
export function Excerpt({children}) {
  return <blockquote className="max-h-36 overflow-auto border-s-2 border-primary ps-3 text-sm leading-relaxed break-words">{children}</blockquote>;
}
export function NoteCard({note,user,update,remove,source}) {
  return <article className="card card-sm card-border bg-base-100"><div className="card-body">
    <div className="flex flex-wrap items-center gap-2"><Avatar name={note.author}/><b>{note.author}</b>
      <span className="badge badge-soft badge-sm ms-auto">{note.public?<><Globe2 size={12}/>公开</>:<><LockKeyhole size={12}/>仅自己</>}</span></div>
    <Excerpt>{note.quote}</Excerpt><p className="whitespace-pre-wrap break-words">{note.text}</p>
    {source&&<a className="link link-primary text-xs" href={'#/book/'+note.book+'/'+note.ch}>{source}<ArrowUpRight className="inline" size={13}/></a>}
    {user===note.user&&<div className="card-actions justify-end">
      <button className="btn btn-xs btn-ghost" onClick={()=>update(note.id)}>{note.public?'设为私密':'设为公开'}</button>
      <button className="btn btn-xs btn-ghost btn-error" onClick={()=>remove(note.id)} aria-label="删除这条笔记"><Trash2 size={13}/>删除</button>
    </div>}
  </div></article>;
}
export function Login({choose}) {
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();if(busy)return;const data=new FormData(e.currentTarget);setBusy(true);setError('');try{choose(await api('/auth/login','POST',Object.fromEntries(data)))}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <main className="hero min-h-dvh bg-base-200"><form onSubmit={submit} className="card m-4 w-[min(26rem,92vw)] bg-base-100 shadow-sm"><div className="card-body gap-4"><div className="flex flex-col items-center gap-3 text-center"><img src="/moli.webp" alt="" width="80" height="80" className="size-20 rounded-box"/><h1 className="text-2xl font-bold">醒学堂</h1></div><label className="fieldset">账号<input className="input w-full" name="username" autoComplete="username" required autoFocus/></label><label className="fieldset">密码<input type="password" className="input w-full" name="password" autoComplete="current-password" required/></label>{error&&<p role="alert" className="text-error">{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy?'正在登录…':'登录'}</button></div></form></main>
}

