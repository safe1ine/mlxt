import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, ChevronRight, Check } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserCircleIcon, Logout01Icon } from '@hugeicons/core-free-icons';
import { books, seedNotes } from './library';
import { go, useSaved, Brand, Modal, Login } from './shared';
import Reader from './Reader';
import './style.css';

const href = (b,ch) => '#/book/'+b.id+(ch?'/'+ch.id:'');
function BookCard({b}) {
  return <a className="card card-sm bg-base-100 shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary" href={href(b)} aria-label={'打开'+b.title}><figure><img className="aspect-[5/2] w-full object-cover" src={b.cover} alt=""/></figure>
    <div className="card-body">
      <h2 className="card-title">{b.title}</h2><p className="text-base-content/70">{b.desc}</p>
    </div></a>;
}
function Shelf() {
  return <section aria-label="书架" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{books.map(b=><BookCard key={b.id} b={b}/>)}</section>;
}
function Series({b}) { return <div className="space-y-5">
  <section className="card bg-base-100 shadow-sm md:card-side"><figure className="md:w-2/5"><img className="h-44 w-full object-cover md:h-full" src={b.cover} alt={b.title+'图版'}/></figure>
    <div className="card-body"><h1 className="card-title text-3xl">{b.title}</h1><p>{b.desc}</p>
      <div className="card-actions mt-2"><a className="btn btn-primary" href={href(b,b.chapters[0])}><BookOpen size={16}/>开始阅读</a></div>
    </div></section><h2 className="text-xl font-bold">章节目录 <span className="badge badge-neutral badge-sm">{b.chapters.length}</span></h2>
    <ul className="list rounded-box bg-base-100 shadow-sm">{b.chapters.map(c=><li key={c.id}><a className="list-row items-center hover:bg-base-200" href={href(b,c)}><span className="text-2xl font-light opacity-50">{c.id}</span><div><h3 className="font-semibold">{c.title}</h3><p className="mt-1 line-clamp-2 text-base-content/70">{c.body.split('\n')[0]}</p></div><ChevronRight size={16}/></a></li>)}</ul>
  </div>; }
function App() {
  const [route,setRoute]=useState(location.hash.slice(1)||'/shelf'); const [user,setUser]=useSaved('user','lin');
  const [notes,setNotes]=useSaved('notes',seedNotes);
  const [toast,setToast]=useState(''),[deleting,setDeleting]=useState(null);
  useEffect(()=>{const change=()=>{setRoute(location.hash.slice(1)||'/shelf');document.getElementById('profile-actions')?.hidePopover();window.scrollTo(0,0)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2200);return()=>clearTimeout(t)},[toast]);
  const [page,id,cid]=route.split('/').filter(Boolean),b=page==='book'&&books.find(x=>x.id===id),ch=b&&b.chapters.find(x=>x.id===cid);
  const update=id=>setNotes(prev=>prev.map(n=>n.id===id&&n.user===user?{...n,public:!n.public}:n));
  if(!user)return <Login choose={id=>{setUser(id);go('/shelf');setToast('已进入演示书房')}}/>;
  return <div className="min-h-dvh bg-base-200/50">
    <header className="sticky top-0 z-30 bg-base-100 shadow-xs"><div className="navbar mx-auto h-16 max-w-[1440px] gap-2 px-4 sm:px-6 xl:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-5">
        {b&&!ch?<div className="shrink-0"><Brand/></div>:<a className="shrink-0" href="#/shelf" aria-label="醒学堂，返回书架"><Brand/></a>}
        {b&&<select className="select select-sm min-w-0 max-w-48" aria-label="切换书籍" value={b.id} onChange={e=>go('/book/'+e.target.value)}>
          {books.map(book=><option key={book.id} value={book.id}>{book.title}</option>)}
        </select>}
        {ch&&<select aria-label="切换章节" className="select select-sm w-24 shrink-0 sm:w-32" value={ch.id} onChange={e=>go('/book/'+b.id+'/'+e.target.value)}>{b.chapters.map(c=><option key={c.id} value={c.id}>{c.id===ch.id?'第 '+c.id+' 章':'第 '+c.id+' 章 · '+c.title}</option>)}</select>}
      </div>
      <span className="badge badge-soft badge-success hidden sm:inline-flex"><span className="status status-success"/>演示空间</span>
      <div className="dropdown dropdown-end" onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.querySelector('button').focus();document.getElementById('profile-actions')?.hidePopover()}}}>
        <button className="btn btn-circle btn-ghost" aria-label="个人账户" title="个人账户" popoverTarget="profile-actions" style={{anchorName:'--profile-trigger'}}><HugeiconsIcon icon={UserCircleIcon} size={26} aria-hidden="true"/></button>
        <ul id="profile-actions" popover="auto" aria-label="个人账户操作" className="dropdown dropdown-end menu w-36 rounded-box bg-base-100 shadow-md" style={{positionAnchor:'--profile-trigger'}}>
          <li><button onClick={()=>{setUser(null);go('/shelf')}}><HugeiconsIcon icon={Logout01Icon} size={17} aria-hidden="true"/>登出</button></li>
        </ul>
      </div>
    </div></header>
    <main className={'mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-8 '+(ch?'py-4':'py-4 sm:py-6 xl:py-8')}>{b?(ch?<Reader key={user+b.id+ch.id} {...{b,ch,user,update}} notes={notes.filter(n=>(n.public||n.user===user)&&n.book===b.id&&n.ch===ch.id)} add={n=>setNotes(prev=>[n,...prev])} remove={setDeleting} notify={setToast}/>:<Series b={b}/>):<Shelf/>}</main>
    {deleting&&<Modal title="删除这条笔记？" close={()=>setDeleting(null)}><p>删除后无法恢复，章节原文不会改变。</p><div className="modal-action"><button className="btn" onClick={()=>setDeleting(null)}>保留笔记</button><button className="btn btn-error" onClick={()=>{setNotes(prev=>prev.filter(n=>n.id!==deleting||n.user!==user));setDeleting(null);setToast('笔记已删除')}}>确认删除</button></div></Modal>}
    {toast&&<div className="toast toast-center z-40"><div className="alert alert-success" role="status"><Check size={15}/>{toast}</div></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);

