import React,{useState,useRef,useEffect} from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
import {ArrowLeft,ArrowRight,ArrowUp,BookOpen,NotebookPen,GraduationCap,MessageCircleQuestion,PenLine,Quote,X,Feather} from 'lucide-react';
import {asset} from './api';
import {useChat} from './chat';
import {Modal,NoteCard,Empty,Excerpt} from './shared';

function ChapterOutline({article,chapter,onJump}) {
  const [items,setItems]=useState([]),[active,setActive]=useState(0);
  const listRef=useRef(null);
  useEffect(()=>{
    const nodes=Array.from(article.current.querySelectorAll('h1,h2,h3'));
    setItems(nodes.map(node=>({label:node.innerText.trim(),level:Number(node.tagName.slice(1))})));
    let frame=0;
    const measure=()=>{frame=0;const line=document.querySelector('header').getBoundingClientRect().bottom+24;
      setActive(Math.max(0,nodes.findLastIndex(node=>node.getBoundingClientRect().top<=line)));};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)};
    measure();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    return ()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame)};
  },[article,chapter]);
  // 长章节里当前小节可能滚出目录可视范围，只调整目录自身滚动，不带动页面。
  useEffect(()=>{
    const list=listRef.current,item=list?.querySelector('[aria-current="location"]');
    if(!list||!item)return;
    const frame=list.getBoundingClientRect(),target=item.getBoundingClientRect();
    if(target.top<frame.top)list.scrollTop-=frame.top-target.top;
    else if(target.bottom>frame.bottom)list.scrollTop+=target.bottom-frame.bottom;
  },[active]);
  function jump(index) {
    const heading=article.current.querySelectorAll('h1,h2,h3')[index];
    if(!heading)return;
    onJump?.();
    requestAnimationFrame(()=>{heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});setActive(index)});
  }
  return <nav aria-label="内容目录" className="card card-sm shrink-0 scroll-mt-4 bg-base-100 shadow-sm">
    <ul ref={listRef} className="menu menu-sm max-h-[30dvh] w-full flex-nowrap overflow-y-auto p-3">{items.map(({label,level},i)=><li key={i} aria-current={active===i?'location':undefined} className={level===3?'ps-6':level===2?'ps-3':''}>
      <button className={'btn btn-ghost btn-sm h-auto min-h-0 w-full justify-start bg-transparent! py-1 text-start font-normal hover:bg-base-content/10! '+(active===i?'text-primary font-semibold':'text-base-content/70')} onClick={()=>jump(i)}>{label}</button>
    </li>)}</ul>
  </nav>;
}

function Render({text,book}) {
  return <div className="min-w-0 space-y-4 leading-relaxed break-words [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden">
    <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex,rehypeHighlight]} components={{
      h2:({children})=><h2 className="mt-6 text-xl font-bold">{children}</h2>,
      h3:({children})=><h3 className="font-semibold">{children}</h3>,
      blockquote:({children})=><Excerpt>{children}</Excerpt>,
      ol:({children})=><ol className="list-decimal space-y-1 ps-5">{children}</ol>,
      ul:({children})=><ul className="list-disc space-y-1 ps-5">{children}</ul>,
      pre:({children})=><div className="min-w-0 max-w-full overflow-hidden rounded-box"><pre className="overflow-x-auto text-sm [&>code]:block [&>code]:overflow-x-auto [&>code]:bg-neutral [&>code]:p-4 [&>code]:text-neutral-content">{children}</pre></div>,
      img:({src,alt})=><img className="w-full rounded-box" src={asset(book,src)} alt={alt} loading="lazy"/>,
      a:({href,children})=><a className="link link-primary" href={href?.startsWith('assets/')?asset(book,href):href} target="_blank" rel="noreferrer">{children}</a>
    }}>{text}</Markdown>
  </div>;
}

const TONES=8;
const toneOf=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.codePointAt(0))>>>0;return h%TONES};
function noteRanges(root,note,version){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node,all='',nodes=[];while(node=walker.nextNode()){nodes.push([all.length,node]);all+=node.textContent}let start=note.offset;if(note.version!==version||start==null||all.slice(start,start+note.quote.length)!==note.quote){const hits=[];for(let pos=all.indexOf(note.quote);pos>=0;pos=all.indexOf(note.quote,pos+1)){if((!note.prefix||all.slice(0,pos).endsWith(note.prefix))&&(!note.suffix||all.slice(pos+note.quote.length).startsWith(note.suffix)))hits.push(pos)}if(hits.length!==1)return [];start=hits[0]}const end=start+note.quote.length;const a=nodes.find(([off,t])=>off+t.length>start),b=nodes.find(([off,t])=>off+t.length>=end);if(!a||!b)return [];const r=new Range();r.setStart(a[1],start-a[0]);r.setEnd(b[1],end-b[0]);return [r]}
export default function Reader({b,ch,user,notes,add,remove,notify,aiReady,path}){const [tab,setTab]=useState('ai');const [sel,setSel]=useState(null);const [draft,setDraft]=useState(null);const [text,setText]=useState('');const [prompt,setPrompt]=useState('');const [quoted,setQuoted]=useState('');const {messages,busy,send:ask}=useChat(path);const [saving,setSaving]=useState(false);const content=useRef(null),input=useRef(null),thread=useRef(null),side=useRef(null);const noteHits=useRef([]),[openNotes,setOpenNotes]=useState([]);const index=b.chapters.findIndex(c=>c.id===ch.id);const noteKey=notes.map(n=>n.id).join(',');useEffect(()=>{if(!globalThis.CSS?.highlights||!globalThis.Highlight)return;const groups=new Map(),entries=[];for(const n of notes){const rs=noteRanges(content.current,n,ch.version);if(!rs.length)continue;entries.push({note:n,range:rs[0]});const t=toneOf(n.id);groups.set(t,[...(groups.get(t)||[]),...rs])}noteHits.current=entries;for(const [t,rs] of groups)CSS.highlights.set('note-'+t,new Highlight(...rs));return()=>{for(const t of groups.keys())CSS.highlights.delete('note-'+t)}},[noteKey]);useEffect(()=>{const el=content.current;if(!el)return;let frame=0;const at=e=>{const cr=document.caretRangeFromPoint?.(e.clientX,e.clientY)||(()=>{const p=document.caretPositionFromPoint?.(e.clientX,e.clientY);if(!p)return null;const r=document.createRange();r.setStart(p.offsetNode,p.offset);r.collapse(true);return r})();if(!cr)return [];const node=cr.startContainer,off=cr.startOffset;return noteHits.current.filter(({range})=>{try{return range.comparePoint(node,off)===0}catch{return false}}).map(({note})=>note)};const move=e=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;el.style.cursor=at(e).length?'pointer':''})};const leave=()=>{el.style.cursor=''};const click=e=>{if(window.getSelection()?.toString().trim())return;const found=at(e);if(found.length)setOpenNotes(found)};el.addEventListener('mousemove',move);el.addEventListener('mouseleave',leave);el.addEventListener('click',click);return()=>{cancelAnimationFrame(frame);el.removeEventListener('mousemove',move);el.removeEventListener('mouseleave',leave);el.removeEventListener('click',click)}},[noteKey]);useEffect(()=>{if(thread.current)thread.current.scrollTop=thread.current.scrollHeight},[messages,tab]);useEffect(()=>{const readSelection=()=>{const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount||!content.current?.contains(s.anchorNode)||!content.current.contains(s.focusNode)){setSel(null);return}const r=s.getRangeAt(0),rect=r.getBoundingClientRect();const quote=r.toString();if(!quote.trim())return;const before=r.cloneRange();before.selectNodeContents(content.current);before.setEnd(r.startContainer,r.startOffset);setSel({quote,offset:before.toString().length,prefix:before.toString().slice(-64),suffix:content.current.textContent.slice(before.toString().length+quote.length,before.toString().length+quote.length+64),left:Math.min(innerWidth-190,Math.max(8,rect.left)),top:Math.max(8,rect.top-47)})};
  let dragging=false;
  const clear=()=>setSel(null);
  const down=e=>{if(e.button===0&&content.current?.contains(e.target)){dragging=true;clear()}};
  const up=e=>{if(e.button===0&&dragging){dragging=false;readSelection()}};
  const changed=()=>{if(!dragging)readSelection()};
  const cancel=()=>{dragging=false;clear()};
  document.addEventListener('mousedown',down);window.addEventListener('mouseup',up);
  document.addEventListener('selectionchange',changed);window.addEventListener('blur',cancel);window.addEventListener('scroll',clear,true);
  return()=>{document.removeEventListener('mousedown',down);window.removeEventListener('mouseup',up);document.removeEventListener('selectionchange',changed);window.removeEventListener('blur',cancel);window.removeEventListener('scroll',clear,true)}},[]);
const article=useRef(null),sheetRef=useRef(null);
const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 1023px)').matches),[sheet,setSheet]=useState(null);
useEffect(()=>{const mq=matchMedia('(max-width: 1023px)');const change=()=>{setMobile(mq.matches);setSheet(null)};mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change)},[]);
useEffect(()=>{const el=sheetRef.current;if(!sheet||!el)return;el.showModal();return()=>el.close()},[sheet]);
function focusPanel(t){setTab(t);if(mobile)setSheet('tools')}
function resetSel(){window.getSelection()?.removeAllRanges();setSel(null)}function send(q=prompt){if(!aiReady||busy||!q.trim())return;ask(q.trim(),quoted);setPrompt('');setQuoted('')}
const toolsPanel=(      <section ref={side} className="card flex-1 min-h-0 min-w-0 bg-base-100 lg:shadow-sm">
      <div role="tablist" aria-label="章节工具" className="tabs tabs-border shrink-0 px-3 pt-2">
        {[['ai','AI 助教',GraduationCap],['notes','笔记 · '+notes.length,NotebookPen]].map(([v,label,Icon])=><button key={v} id={'tab-'+v} role="tab" aria-selected={v===tab} aria-controls="reading-panel" tabIndex={v===tab?0:-1} className={'tab gap-2 '+(v===tab?'tab-active':'')} onClick={()=>setTab(v)} onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?'ai':e.key==='End'?'notes':v==='ai'?'notes':'ai';setTab(next);document.getElementById('tab-'+next)?.focus()}}}><Icon size={16}/>{label}</button>)}
      </div>
      <div role="tabpanel" id="reading-panel" aria-labelledby={'tab-'+tab} className="flex min-h-0 flex-1 flex-col">
      {tab==='notes'?<div className="space-y-4 overflow-y-auto p-4"><h3 className="card-title">本章笔记</h3><p className="text-sm text-base-content/70">选中原文即可添加笔记，所有笔记对书房成员可见。</p>
        {notes.map(n=><NoteCard key={n.id} note={n} {...{user,remove}} tone={toneOf(n.id)}/>)}{!notes.length&&<Empty icon={Feather} title="等你落下第一笔">阅读时遇到有感触的文字，就把它留下。</Empty>}
      </div>:<><div className="min-h-0 flex-1 space-y-4 overflow-auto p-4" ref={thread}>
        <div className="flex items-center gap-2"><GraduationCap className="text-primary" size={20}/><h3 className="card-title">和这一章聊聊</h3></div><p className="text-xs text-base-content/65">当前章节：{ch.title}</p><p className="text-sm">从本章的重点开始，或选中原文再提问。对话仅自己可见。</p>
        <div className="flex flex-wrap gap-2">{['概括本章重点',ch.body.includes('```')?'解释代码和公式':'给我一个阅读练习'].map(q=><button disabled={!aiReady||busy} className="btn btn-sm btn-soft btn-primary" onClick={()=>send(q)} key={q}>{q}<ArrowRight size={13}/></button>)}</div>
        {messages.map((m,i)=><div className={'chat '+(m.role==='user'?'chat-end':'chat-start')} key={i}><div className="chat-header">{m.role==='ai'?'醒学堂助教':'我'}</div>
          <div className={'chat-bubble min-w-0 max-w-[95%] '+(m.role==='user'?'chat-bubble-primary':'')}>{m.quote&&<Excerpt>{m.quote}</Excerpt>}{m.role==='user'?<p className="whitespace-pre-wrap break-words">{m.text}</p>:m.text?<Render text={m.text} book={b.id}/>:busy&&i===messages.length-1?<span className="flex items-center gap-2 text-base-content/60" role="status"><span className="loading loading-dots loading-sm"/><span className="sr-only">正在生成回答</span></span>:null}</div></div>)}
      </div><form className="space-y-2 border-t border-base-300 p-3" onSubmit={e=>{e.preventDefault();send()}}>
        {quoted&&<div className="alert alert-soft py-2"><Quote size={14}/><span className="line-clamp-2 break-all text-xs">{quoted}</span><button type="button" className="btn btn-circle btn-ghost btn-xs" aria-label="移除引用" onClick={()=>setQuoted('')}><X size={13}/></button></div>}
        <textarea disabled={!aiReady} maxLength={4000} className="textarea w-full resize-none text-base lg:text-sm" rows="2" ref={input} aria-label="关于本章提问" placeholder="关于这一章，聊点什么…" value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
        <div className="flex items-center justify-between gap-2"><small className="text-xs text-base-content/65">{!aiReady?'AI 助教尚未配置':busy?'正在回答…':'仅本章有效，刷新后清空'}</small><button className="btn btn-sm btn-primary btn-square" disabled={!aiReady||busy||!prompt.trim()} aria-label="发送提问">{busy?<span className="loading loading-spinner loading-xs" aria-hidden="true"/>:<ArrowUp size={16}/>}</button></div>
      </form></>}
      </div></section>);
return <div>
  <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
    <section ref={article} className="card min-w-0 bg-base-100 shadow-sm [&_:is(h1,h2,h3)]:scroll-mt-4"><div className="card-body gap-4 sm:p-8">
      <h1 className="card-title break-words text-2xl sm:text-3xl">{ch.title}</h1>
      <div ref={content} className="min-w-0 max-w-[44em] text-base [&_p]:leading-[1.8]"><Render text={ch.body} book={b.id}/></div>
      <div className="divider my-1"/><footer className="card-actions justify-between">{index>0?<a className="btn btn-sm" href={'#/book/'+b.id+'/'+b.chapters[index-1].id}><ArrowLeft size={14}/>上一章</a>:<span/>}
        {index+1<b.chapters.length&&<a className="btn btn-sm btn-primary" href={'#/book/'+b.id+'/'+b.chapters[index+1].id}>下一章<ArrowRight size={14}/></a>}
      </footer></div></section>
    {!mobile&&<aside className="sticky top-20 flex h-[calc(100dvh-6rem)] min-w-0 flex-col gap-4"><ChapterOutline article={article} chapter={ch}/>{toolsPanel}</aside>}
  </div>
  {mobile&&<div className="sticky bottom-0 z-20 flex justify-center bg-base-100 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-sm"><div className="join">
    <button className="btn join-item" onClick={()=>setSheet('outline')}>内容目录</button><button className="btn join-item" onClick={()=>focusPanel('ai')}>AI 助教</button><button className="btn join-item" onClick={()=>focusPanel('notes')}>本章笔记</button>
  </div></div>}
  {mobile&&sheet&&<dialog ref={sheetRef} className="modal modal-bottom" aria-label={sheet==='outline'?'内容目录':'章节工具'} onCancel={()=>setSheet(null)}>
    <div className={'modal-box flex flex-col overflow-hidden px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] '+(sheet==='tools'?'h-[min(88dvh,44rem)]':'')}><button autoFocus className="btn btn-sm btn-ghost self-end" onClick={()=>setSheet(null)}>关闭</button>
    {sheet==='outline'?<ChapterOutline article={article} chapter={ch} onJump={()=>{sheetRef.current.close();setSheet(null)}}/>:toolsPanel}</div>
    <form method="dialog" className="modal-backdrop" onSubmit={e=>{e.preventDefault();setSheet(null)}}><button>关闭弹层</button></form>
  </dialog>}
  {sel&&!draft&&<div className="join fixed z-40 shadow-md" style={{left:sel.left,top:sel.top}} onPointerDown={e=>e.preventDefault()}>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setDraft(sel);setText('');setPub(true);resetSel()}}><PenLine size={14}/>写笔记</button>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setQuoted(sel.quote);resetSel();focusPanel('ai');requestAnimationFrame(()=>input.current?.focus({preventScroll:true}))}}><MessageCircleQuestion size={14}/>问 AI</button></div>}
  {draft&&<Modal title="写一条笔记" close={()=>setDraft(null)}><Excerpt>{draft.quote}</Excerpt>
    <fieldset className="fieldset"><label className="fieldset-legend" htmlFor="note">我的想法</label><textarea id="note" className="textarea w-full" rows="4" autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="记下此刻的想法…"/>
      </fieldset>
    <div className="modal-action"><button className="btn" onClick={()=>setDraft(null)}>取消</button><button disabled={saving||!text.trim()} className="btn btn-primary" onClick={async()=>{setSaving(true);try{await add({quote:draft.quote,offset:draft.offset,prefix:draft.prefix,suffix:draft.suffix,version:ch.version,text:text.trim()});setDraft(null);focusPanel('notes');notify('笔记已保存')}catch(e){notify(e.message)}finally{setSaving(false)}}}>保存笔记</button></div></Modal>}
{openNotes.length>0&&<Modal title="这里的笔记" close={()=>setOpenNotes([])}><div className="space-y-4">{openNotes.map(n=><div key={n.id} className="space-y-2"><div className="flex flex-wrap items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{backgroundColor:'var(--note-tone-'+toneOf(n.id)+')'}} aria-hidden="true"/><b>{n.author}</b></div><Excerpt>{n.quote}</Excerpt><p className="whitespace-pre-wrap break-words">{n.text}</p></div>)}</div></Modal>}
  </div>;
}

