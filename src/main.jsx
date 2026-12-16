import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, ClipboardList, ChevronDown, ChevronRight, Check } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserCircleIcon, Logout01Icon } from '@hugeicons/core-free-icons';
import {api,useResource} from './api';
import { go, Brand, Modal, Login } from './shared';
import Reader from './Reader';
import BookQuiz from './BookQuiz';
import './style.css';

const href = (b,ch) => '#/book/'+b.id+(ch?'/'+ch.id:'');

function PickerChapterLink({book,chapter,item,onPick}) {
  return <li aria-current={item.id===chapter.id?'true':undefined}>
    <a href={href(book,item)} className={item.id===chapter.id?'bg-base-200':''} onClick={onPick}>
      <span className="flex w-full min-w-0 items-center gap-3 py-1">
        <span className="badge badge-ghost badge-sm shrink-0">{item.id}</span>
        <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{item.title}</span>
          <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-base-content/70">{item.preview}</span></span>
        {item.id===chapter.id&&<Check size={15} className="shrink-0 text-primary" aria-hidden="true"/>}
      </span>
    </a>
  </li>;
}
function PickerGroup({book,chapter,group,depth=0,onPick}) {
  return <li>
    <div className={'menu-title flex items-center justify-between gap-2 py-1 '+(depth?'text-xs text-base-content/65':'text-base-content/85')}>
      <span className="truncate">{group.title}</span>
      <span className="badge badge-ghost badge-xs shrink-0">{group.count}</span>
    </div>
    <ul className="ms-0 ps-0 whitespace-normal wrap-anywhere before:hidden">
      {group.groups?.length
        ? group.groups.map(g=><PickerGroup key={g.id} {...{book,chapter,onPick}} group={g} depth={depth+1}/>)
        : group.chapters.map(c=><PickerChapterLink key={c.id} {...{book,chapter,onPick}} item={c}/>)}
    </ul>
  </li>;
}
function HeaderPicker({book,chapter,items,groups}) {
  const trigger=useRef(null), panel=useRef(null);
  const label=chapter?'切换章节':'切换书籍', selected=chapter||book;
  const panelId=chapter?'chapter-picker':'book-picker';
  const close=()=>panel.current?.hidePopover();
  useEffect(()=>{panel.current?.hidePopover()},[book.id,chapter?.id]);
  return <>
    <button type="button" ref={trigger} popoverTarget={panelId} aria-label={label+'：'+selected.title} title={label+'：'+selected.title}
      className={'btn btn-sm min-w-0 justify-between '+(chapter?'max-w-64':'max-w-48')}>
      <span className="truncate">{selected.title}</span><ChevronDown size={14} className="shrink-0"/>
    </button>
    <nav ref={panel} id={panelId} popover="auto" aria-label={label}
      style={{'--picker-width':chapter?'24rem':'30rem'}}
      className="fixed inset-auto top-16 left-[clamp(1rem,var(--picker-left),calc(100%-min(var(--picker-width),100%-2rem)-1rem))] m-0 max-h-[min(30rem,calc(100dvh-5rem))] w-[min(var(--picker-width),calc(100%-2rem))] overflow-y-auto overscroll-contain rounded-box border border-base-300 bg-base-100 shadow-lg"
      onBeforeToggle={e=>{if(e.newState==='open')e.currentTarget.style.setProperty('--picker-left',trigger.current.getBoundingClientRect().left+'px')}}
      onToggle={e=>{if(e.newState==='open'){const item=e.currentTarget.querySelector('[aria-current]');if(item)item.scrollIntoView({block:'nearest'})}}}>
      <ul className="menu w-full">
        {groups?.length
          ? groups.map(g=><PickerGroup key={g.id} {...{book,chapter,onPick:close}} group={g}/>)
          : items.map(item=><li key={item.id} aria-current={item.id===selected.id?'true':undefined}>
            <a href={chapter?href(book,item):href(item)} className={item.id===selected.id?'bg-base-200':''} onClick={close}>
              <span className="flex w-full min-w-0 items-center gap-3 py-1">
                {chapter?<span className="badge badge-ghost badge-sm shrink-0">{item.id}</span>:<img className="aspect-video w-24 shrink-0 rounded-field object-cover" src={item.cover} alt="" loading="lazy"/>}
                <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{item.title}</span>
                  <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-base-content/70">{chapter?item.preview:item.desc}</span></span>
                {item.id===selected.id&&<Check size={15} className="shrink-0 text-primary" aria-hidden="true"/>}
              </span>
            </a>
          </li>)}
      </ul>
    </nav>
  </>;
}
function Progress({b}){return b.readIds?.length ? <span className="badge badge-soft badge-success badge-sm shrink-0 whitespace-nowrap">读过 {Math.floor(100*b.readIds.length/(b.chapterCount??b.chapters.length))}%</span> : null}
function BookCard({b}) {
  return <a className="card card-sm bg-base-100 shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary" href={href(b)} aria-label={'打开'+b.title}><figure><img className="aspect-video w-full object-cover" src={b.cover} alt=""/></figure>
    <div className="card-body gap-1.5 p-3.5">
      <div className="flex items-start justify-between gap-2"><h2 className="card-title min-w-0 break-words text-sm leading-snug sm:text-base">{b.title}</h2><Progress b={b}/></div><p className="line-clamp-3 text-xs leading-relaxed text-base-content/70">{b.desc}</p>
    </div></a>;
}
function Shelf({books}) {
  return <section aria-label="书架" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{books.map(b=><BookCard key={b.id} b={b}/>)}</section>;
}
function OtherReaders({names}) {
  const [open,setOpen]=useState(false),tip=React.useId();
  if(!Array.isArray(names)||!names.length)return null;
  return <span className="relative z-10 inline-flex" onMouseEnter={()=>setOpen(true)} onMouseLeave={()=>setOpen(false)}>
    <button type="button" className="inline-flex items-center gap-1 rounded text-xs text-base-content/70" aria-label={'查看其他已读读者，共 '+names.length+' 人'} aria-describedby={open?tip:undefined} onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)} onClick={()=>setOpen(true)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
      <span aria-hidden="true" className="flex -space-x-1.5">{names.slice(0,5).map(name=>{const hue=Array.from(name).reduce((h,c)=>(31*h+c.codePointAt(0))>>>0,0)%360;return <span key={name} className="grid size-6 place-items-center rounded-full border-2 border-base-100 font-semibold text-white" style={{backgroundColor:'hsl('+hue+' 55% 35%)'}}>{Array.from(name)[0]}</span>})}</span><span>等人也读过</span>
    </button>
    {open&&<span id={tip} role="tooltip" className="absolute right-0 top-full z-20 w-max max-w-[min(75vw,24rem)] break-words rounded-box bg-neutral px-3 py-2 text-xs text-neutral-content shadow">{names.join('、')}</span>}
  </span>;
}
function ChapterRow({b,item}) {
  return <li className="list-row relative items-center hover:bg-base-200">
    <span className="text-2xl font-light opacity-50">{item.id}</span>
    <div className="flex min-w-0 items-center gap-2 sm:gap-4">
      <div className="min-w-0 flex-1">
        <h3 className="break-words font-semibold"><a className="after:absolute after:inset-0" href={href(b,item)}>{item.title}</a></h3>
        <p className="mt-1 line-clamp-2 text-base-content/70">{item.preview}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 empty:hidden">
        {b.readIds?.includes(item.id)&&<span className="badge badge-soft badge-success badge-xs">已读</span>}
        <OtherReaders names={b.otherReaders?.[item.id]}/>
      </div>
    </div>
    <ChevronRight size={16}/>
  </li>;
}
function CatalogGroup({b,group,depth=0}) {
  const heading=depth?'text-base font-semibold':'text-lg font-bold';
  return <details open className="[&[open]>summary>svg]:rotate-90 rounded-box border border-base-300 bg-base-100 shadow-sm">
    <summary className="flex cursor-pointer items-center justify-between gap-3 rounded-box p-4 hover:bg-base-200 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
      <span className={heading}>{group.title}</span><ChevronRight aria-hidden="true" size={16} className="shrink-0"/>
    </summary>
    {group.groups?.length
      ? <div className="space-y-2 border-t border-base-300 p-2 sm:p-3">{group.groups.map(g=><CatalogGroup key={g.id} b={b} group={g} depth={depth+1}/>)}</div>
      : <ul className="list border-t border-base-300">{group.chapters.map(c=><ChapterRow key={c.id} b={b} item={c}/>)}</ul>}
  </details>;
}
function Catalog({b}) {
  if(!b.groups?.length) return <ul className="list rounded-box bg-base-100 shadow-sm">{b.chapters.map(c=><ChapterRow key={c.id} b={b} item={c}/>)}</ul>;
  return <div className="space-y-5">{b.groups.map(g=><CatalogGroup key={g.id} b={b} group={g}/>)}</div>;
}
function Series({b,aiReady,userId}) {
  const [testing,setTesting]=useState(false);
  return <div className="space-y-5">
  <section className="card bg-base-100 shadow-sm md:card-side"><figure className="md:w-2/5"><img className="h-44 w-full object-cover md:h-full" src={b.cover} alt={b.title+'图版'}/></figure>
    <div className="card-body"><div className="flex items-start justify-between gap-2"><h1 className="card-title min-w-0 break-words text-3xl">{b.title}</h1><Progress b={b}/></div><p>{b.desc}</p>
      <div className="card-actions mt-2"><a className="btn btn-primary" href={href(b,b.chapters[0])}><BookOpen size={16}/>开始阅读</a><button type="button" className="btn btn-outline" disabled={!b.chapters.length} onClick={()=>setTesting(true)}><ClipboardList size={16} aria-hidden="true"/>参加测试</button></div>
    </div></section>
    <Catalog b={b}/>
    {testing&&<BookQuiz key={userId} userId={userId} book={b} ready={aiReady} close={()=>setTesting(false)}/>}
  </div>; }
function App() {
  const [user,setUser]=useState(undefined),[startup,setStartup]=useState('');
  useEffect(()=>{api('/auth/me').then(setUser).catch(e=>e.status===401?setUser(null):setStartup(e.message));const expired=()=>setUser(null);window.addEventListener('session-ended',expired);return()=>window.removeEventListener('session-ended',expired)},[]);
  if(startup)return <p role="alert">{startup} <button className="btn" onClick={()=>location.reload()}>重试</button></p>;
  if(user===undefined)return <p className="p-4">正在连接书房…</p>;
  if(!user)return <Login choose={u=>{go('/shelf');setUser(u)}}/>;
  return <Workspace key={user.id} user={user} logout={()=>setUser(null)}/>;
}
function Workspace({user,logout}){
  const [progressHost,setProgressHost]=useState(null);
  const [route,setRoute]=useState(location.hash.slice(1)||'/shelf');
  const shelf=useResource('/books'),progress=useResource('/read-progress');
  const [marked,setMarked]=useState([]);
  const ids=id=>[...new Set([...(progress.data||[]),...marked].filter(r=>r.book===id).map(r=>r.ch))];
  const books=(shelf.data||[]).map(b=>({...b,readIds:ids(b.id)}));
  const [toast,setToast]=useState(''),[deleting,setDeleting]=useState(null);
  useEffect(()=>{const change=()=>{setRoute(location.hash.slice(1)||'/shelf');document.getElementById('profile-actions')?.hidePopover();window.scrollTo(0,0)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2200);return()=>clearTimeout(t)},[toast]);
  const [page,id,cid]=route.split('/').filter(Boolean),path=page==='book'?'/books/'+encodeURIComponent(id):null;
  const detail=useResource(path),b=detail.data&&{...detail.data,readIds:ids(detail.data.id)},chapterPath=path&&cid?path+'/chapters/'+encodeURIComponent(cid):null,chapter=useResource(chapterPath),ch=chapter.data;
  const notePath=chapterPath?chapterPath+'/notes':null,record=useResource(notePath);const [changed,setChanged]=useState(null);
  const notes=changed?.source===record.data&&changed?.path===notePath?changed.list:record.data||[];
  function editNotes(fn){setChanged(prev=>({path:notePath,source:record.data,list:fn(prev?.source===record.data&&prev?.path===notePath?prev.list:record.data||[])}))}
  const add=async n=>{const result=await api(notePath,'POST',n);editNotes(list=>[result,...list])};
  // 笔记一律公开，不再需要切换可见性
  async function markRead(){await api(chapterPath+'/read','PUT');setMarked(prev=>prev.some(r=>r.book===id&&r.ch===cid)?prev:[...prev,{book:id,ch:cid}])}
  const loadError=progress.error||shelf.error||detail.error||chapter.error||record.error;
  return <div className="min-h-dvh bg-base-200/50">
    <header className="sticky top-0 z-30 bg-base-100 shadow-xs"><div className="navbar mx-auto h-16 max-w-[1440px] gap-2 px-4 sm:px-6 xl:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-5">
        <a className="shrink-0" href="#/shelf" aria-label="茉莉学堂，返回书架"><Brand/></a>
        {b&&(cid?<a href={href(b)} className="btn btn-sm min-w-0 max-w-48 justify-between" aria-label={'返回《'+b.title+'》章节列表'} title={'返回《'+b.title+'》章节列表'}>
          <span className="truncate">{b.title}</span>
        </a>:<HeaderPicker book={b} items={books}/>)}
        {b&&ch&&<HeaderPicker book={b} chapter={ch} items={b.chapters} groups={b.groups}/>} 
      </div>

      <div className="dropdown dropdown-end" onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.querySelector('button').focus();document.getElementById('profile-actions')?.hidePopover()}}}>
        <button className="btn btn-circle btn-ghost" aria-label="个人账户" title="个人账户" popoverTarget="profile-actions" style={{anchorName:'--profile-trigger'}}><HugeiconsIcon icon={UserCircleIcon} size={26} aria-hidden="true"/></button>
        <ul id="profile-actions" popover="auto" aria-label="个人账户操作" className="dropdown dropdown-end menu w-36 rounded-box bg-base-100 shadow-md" style={{positionAnchor:'--profile-trigger'}}>
          <li><button onClick={async()=>{try{await api('/auth/logout','POST');logout();go('/shelf')}catch(e){setToast(e.message)}}}><HugeiconsIcon icon={Logout01Icon} size={17} aria-hidden="true"/>登出</button></li>
        </ul>
      </div>
    </div><div ref={setProgressHost}/></header>
    <main className={'mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-8 '+(ch?'py-4':'py-4 sm:py-6 xl:py-8')}>{loadError?<div role="alert" className="alert">{loadError}<button className="btn" onClick={()=>location.reload()}>重试</button></div>:!progress.data||!shelf.data||(path&&!b)||(chapterPath&&(!ch||!record.data))?<p>正在加载…</p>:b?(ch?<Reader key={chapterPath} {...{b,ch,notes,add,markRead,progressHost}} user={user.id} aiReady={user.aiReady} path={chapterPath} remove={setDeleting} notify={setToast}/>:<Series userId={user.id} key={b.id} b={b} aiReady={user.aiReady}/>):<Shelf books={books}/>}</main>
    {deleting&&<Modal title="删除这条笔记？" close={()=>setDeleting(null)}><p>删除后无法恢复，章节原文不会改变。</p><div className="modal-action"><button className="btn" onClick={()=>setDeleting(null)}>保留笔记</button><button className="btn btn-error" onClick={async()=>{try{await api('/notes/'+deleting,'DELETE');editNotes(list=>list.filter(n=>n.id!==deleting));setDeleting(null);setToast('笔记已删除')}catch(e){setToast(e.message)}}}>确认删除</button></div></Modal>}
    {toast&&<div className="toast toast-center z-40"><div className="alert alert-success" role="status"><Check size={15}/>{toast}</div></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);

