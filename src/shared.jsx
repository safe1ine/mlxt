import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, X, Globe2, LockKeyhole, Trash2, ArrowUpRight } from 'lucide-react';
import { people } from './library';

export const go = path => { location.hash = path; };
export function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try { const raw = localStorage.getItem('shanye.1.' + key); return raw === null ? initial : JSON.parse(raw); }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem('shanye.1.' + key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, set];
}

export function Brand() {
  return <div className="flex items-center gap-3">
    <div className="avatar avatar-placeholder"><div className="w-10 rounded-box bg-primary text-primary-content"><BookOpen size={21}/></div></div>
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
    <div className="flex flex-wrap items-center gap-2"><Avatar name={people[note.user]}/><b>{people[note.user]}</b>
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
  return <main className="hero min-h-dvh bg-base-200"><div className="hero-content w-full">
    <section className="card w-full max-w-md bg-base-100 shadow-sm"><div className="card-body gap-5"><Brand/>
      <h1 className="card-title text-2xl">一起翻开下一页。</h1><p>选择一个演示身份，进入共享书架。不同身份有各自的私密笔记与章节对话。</p>
      <div className="grid gap-2">{Object.entries(people).map(([id,name],i)=><button className={'btn '+(!i?'btn-primary':'btn-outline')} key={id} onClick={()=>choose(id)}>以{name}的身份进入<ArrowUpRight size={16}/></button>)}</div>
      <small className="text-base-content/65">前端原型 · 无需密码，不代表真实身份验证</small>
    </div></section></div></main>;
}

