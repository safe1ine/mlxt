import React,{useState,useRef,useEffect} from 'react';
import {createPortal} from 'react-dom';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
import {ArrowLeft,ArrowRight,ArrowUp,BookOpen,NotebookPen,GraduationCap,MessageCircleQuestion,PenLine,Quote,X,Feather} from 'lucide-react';
import {asset} from './api';
import {useChat} from './chat';
import {useQuiz} from './quiz';
import {trackReading} from './readingPosition.js';
import QuizPanel from './QuizPanel';
import {ClipboardCheck} from 'lucide-react';
import {Modal,NoteCard,Empty,Excerpt} from './shared';

// 以正文末行刚好露出时的位置为终点；显示进度和点击跳转使用同一段滚动范围。
function chapterScrollEnd(body,bar){
  return Math.max(0,window.scrollY+body.getBoundingClientRect().bottom-window.innerHeight+(bar?.offsetHeight||0));
}

function ReadingProgress({host,content,toolbar,mobile}) {
  const [percent,setPercent]=useState(0);
  useEffect(()=>{
    const body=content.current,bar=toolbar.current;
    if(!host||!body)return;
    let frame=0;
    function measure(){
      frame=0;
      const y=Math.max(0,window.scrollY);
      const end=chapterScrollEnd(body,bar);
      setPercent(end-y<=1?100:Math.min(99,Math.round(100*y/end)));
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)};
    const observer=new ResizeObserver(schedule);
    observer.observe(body);if(bar)observer.observe(bar);
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    schedule();
    return ()=>{observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame)};
  },[host,content,toolbar,mobile]);
  function seek(e){
    if(!content.current)return;
    const end=chapterScrollEnd(content.current,toolbar.current);
    if(end>1)window.scrollTo({top:end*e.currentTarget.valueAsNumber/100,behavior:'instant'});
  }
  return host&&createPortal(<div className="relative outline-primary has-[:focus-visible]:outline-2" title={'本章阅读进度：'+percent+'%，点击或拖动跳转'}>
    <progress aria-hidden="true" className="progress progress-primary block h-[3px] w-full rounded-none" max={100} value={percent}/>
    <input type="range" className="absolute inset-x-0 top-1/2 h-6 w-full -translate-y-1/2 cursor-pointer appearance-none opacity-0 [&::-webkit-slider-thumb]:w-0 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:w-0" aria-label="本章阅读进度" aria-valuetext={percent+'%'} min={0} max={100} value={percent} onChange={seek}/>
  </div>,host);
}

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

// 先高亮再按源码换行拆分，跨行的字符串和注释仍保留原有的着色。
function tokenLines(nodes){
  const lines=[[]];
  for(const node of nodes){
    const pieces=node.type==='text'
      ?node.value.split('\n').map(value=>value?[{type:'text',value}]:[])
      :tokenLines(node.children||[]).map(children=>[{...node,children}]);
    pieces.forEach((piece,i)=>{if(i)lines.push([]);lines.at(-1).push(...piece)});
  }
  return lines;
}
function numberCodeLines(){
  return function visit(node){
    const code=node.tagName==='pre'&&node.children?.[0];
    if(code?.tagName!=='code'){node.children?.forEach(visit);return}
    const lines=tokenLines(code.children);
    // Markdown 的末尾换行不额外编号，其余空行照常计数。
    const trailing=lines.length>1&&!lines.at(-1).length;
    if(trailing)lines.pop();
    code.properties.style='--line-digits:'+String(lines.length).length+'ch';
    code.children=lines.flatMap((children,i)=>[
      {type:'element',tagName:'span',properties:{className:['numbered-line']},children:[
        {type:'element',tagName:'span',properties:{className:['line-number'],ariaHidden:true,'data-number':i+1},children:[]},...children]},
      ...(i<lines.length-1||trailing?[{type:'text',value:'\n'}]:[])
    ]);
  };
}
export function Render({text,book,lineNumbers=false}) {
  return <div className="min-w-0 space-y-4 leading-relaxed break-words [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_blockquote]:rounded-r [&_blockquote]:bg-base-content/[0.05] [&_blockquote]:py-2 [&_blockquote]:pe-3">
    <Markdown remarkPlugins={[remarkMath,remarkGfm]} rehypePlugins={lineNumbers?[rehypeKatex,rehypeHighlight,numberCodeLines]:[rehypeKatex,rehypeHighlight]} components={{
      h2:({children})=><h2 className="mt-6 text-xl font-bold">{children}</h2>,
      h3:({children})=><h3 className="font-semibold">{children}</h3>,
      table:({children})=><div className="my-4 w-full overflow-x-auto"><table className="w-full border-collapse text-sm">{children}</table></div>,
      thead:({children})=><thead className="border-b border-base-300">{children}</thead>,
      th:({children})=><th className="whitespace-normal px-2 py-1.5 text-start font-semibold">{children}</th>,
      td:({children})=><td className="border-t border-base-200 px-2 py-1.5 align-top">{children}</td>,
      blockquote:({children})=><Excerpt>{children}</Excerpt>,
      ol:({children})=><ol className="list-decimal space-y-1 ps-5">{children}</ol>,
      ul:({children})=><ul className="list-disc space-y-1 ps-5">{children}</ul>,
      pre:({children})=>lineNumbers
        ?<pre className="numbered-code min-w-0 rounded-box bg-neutral text-sm text-neutral-content">{children}</pre>
        :<div className="min-w-0 max-w-full overflow-hidden rounded-box"><pre className="min-w-0 overflow-x-auto text-sm [&>code]:block [&>code]:overflow-x-auto [&>code]:bg-neutral [&>code]:p-4 [&>code]:text-neutral-content">{children}</pre></div>,
      img:({src,alt})=><img className="w-full rounded-box" src={asset(book,src)} alt={alt} loading="lazy"/>,
      a:({href,children})=><a className="link link-primary" href={href?.startsWith('assets/')?asset(book,href):href} target="_blank" rel="noreferrer">{children}</a>
    }}>{text}</Markdown>
  </div>;
}

const TONES=8;
const toolTabs=[['ai','助教',GraduationCap],['notes','笔记',NotebookPen],['quiz','测试',ClipboardCheck]];
const ChapterBody=React.memo(Render);
const toneOf=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.codePointAt(0))>>>0;return h%TONES};
function noteRanges(root,note,version){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node,all='',nodes=[];while(node=walker.nextNode()){nodes.push([all.length,node]);all+=node.textContent}let start=note.offset;if(note.version!==version||start==null||all.slice(start,start+note.quote.length)!==note.quote){const hits=[];for(let pos=all.indexOf(note.quote);pos>=0;pos=all.indexOf(note.quote,pos+1)){if((!note.prefix||all.slice(0,pos).endsWith(note.prefix))&&(!note.suffix||all.slice(pos+note.quote.length).startsWith(note.suffix)))hits.push(pos)}if(hits.length!==1)return [];start=hits[0]}const end=start+note.quote.length;const a=nodes.find(([off,t])=>off+t.length>start),b=nodes.find(([off,t])=>off+t.length>=end);if(!a||!b)return [];const r=new Range();r.setStart(a[1],start-a[0]);r.setEnd(b[1],end-b[0]);return [r]}
export default function Reader({b,ch,user,notes,add,remove,notify,aiReady,path,markRead,progressHost}){const [tab,setTab]=useState('ai');const [sel,setSel]=useState(null);const [draft,setDraft]=useState(null);const [text,setText]=useState('');const [prompt,setPrompt]=useState('');const [quoted,setQuoted]=useState('');const {messages,busy,send:ask,clear:clearChat,warning:chatWarning}=useChat(path,user);const [confirmClear,setConfirmClear]=useState(false);const [saving,setSaving]=useState(false);const content=useRef(null),input=useRef(null),thread=useRef(null),side=useRef(null);const noteHits=useRef([]),noteList=useRef(null),targetCard=useRef(null),[jump,setJump]=useState(null);const index=b.chapters.findIndex(c=>c.id===ch.id);const noteKey=notes.map(n=>n.id).join(',');useEffect(()=>{if(!globalThis.CSS?.highlights||!globalThis.Highlight)return;const groups=new Map(),entries=[];for(const n of notes){const rs=noteRanges(content.current,n,ch.version);if(!rs.length)continue;entries.push({note:n,range:rs[0]});const t=toneOf(n.id);groups.set(t,[...(groups.get(t)||[]),...rs])}noteHits.current=entries;for(const [t,rs] of groups)CSS.highlights.set('note-'+t,new Highlight(...rs));return()=>{for(const t of groups.keys())CSS.highlights.delete('note-'+t)}},[noteKey]);
useEffect(()=>{
  const el=content.current,registry=globalThis.CSS?.highlights;
  if(!el||!registry||!globalThis.Highlight)return;
  let frame=0,point=null,current=[];
  function hit(x,y){
    const cr=document.caretRangeFromPoint?.(x,y),pos=cr?null:document.caretPositionFromPoint?.(x,y);
    const node=cr?.startContainer??pos?.offsetNode,offset=cr?.startOffset??pos?.offset;
    if(!node||!el.contains(node))return [];
    // 行末空白也可能返回相邻字符的光标位置，只响应实际绘制出的标注。
    return noteHits.current.filter(({range})=>range.comparePoint(node,offset)===0&&Array.from(range.getClientRects()).some(r=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom));
  }
  function paint(hits){
    if(hits.length===current.length&&hits.every((v,i)=>v===current[i]))return;
    // 在两种浓度间切换，而不是将悬停色叠在默认底色上。
    for(const {note,range} of current){
      const tone=toneOf(note.id);
      registry.delete('note-hover-'+tone);
      registry.get('note-'+tone)?.add(range);
    }
    for(const {note,range} of hits){
      const tone=toneOf(note.id),key='note-hover-'+tone;
      registry.get('note-'+tone)?.delete(range);
      if(!registry.has(key)){const h=new Highlight();h.priority=1;registry.set(key,h)}
      registry.get(key).add(range);
    }
    current=hits;el.style.cursor=hits.length?'pointer':'';
  }
  function schedule(){if(point&&!frame)frame=requestAnimationFrame(()=>{
    frame=0;const {x,y}=point;paint(el.contains(document.elementFromPoint(x,y))?hit(x,y):[]);
  })}
  function clear(){cancelAnimationFrame(frame);frame=0;point=null;paint([])}
  function move(e){if(e.buttons){clear();return}point={x:e.clientX,y:e.clientY};schedule()}
  function click(e){
    if(window.getSelection()?.toString().trim())return;
    const ids=hit(e.clientX,e.clientY).map(v=>v.note.id);
    if(!ids.length)return;
    e.preventDefault();clear();setTab('notes');
    if(matchMedia('(max-width: 1023px)').matches)setSheet('tools');
    // 同一段有多条批注时，每次点击依次定位，避免只能查看最上方的一条。
    setJump(prev=>({id:ids[(ids.indexOf(prev?.id)+1)%ids.length]}));
  }
  el.addEventListener('mousemove',move);el.addEventListener('mouseleave',clear);el.addEventListener('mousedown',clear);el.addEventListener('click',click);
  window.addEventListener('scroll',schedule,true);window.addEventListener('blur',clear);
  return ()=>{clear();el.removeEventListener('mousemove',move);el.removeEventListener('mouseleave',clear);el.removeEventListener('mousedown',clear);el.removeEventListener('click',click);window.removeEventListener('scroll',schedule,true);window.removeEventListener('blur',clear)};
},[noteKey]);
useEffect(()=>{if(thread.current)thread.current.scrollTop=thread.current.scrollHeight},[messages,tab]);useEffect(()=>{const readSelection=()=>{const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount||!content.current?.contains(s.anchorNode)||!content.current.contains(s.focusNode)){setSel(null);return}const r=s.getRangeAt(0),rect=r.getBoundingClientRect();const quote=r.toString();if(!quote.trim())return;const before=r.cloneRange();before.selectNodeContents(content.current);before.setEnd(r.startContainer,r.startOffset);setSel({quote,offset:before.toString().length,prefix:before.toString().slice(-64),suffix:content.current.textContent.slice(before.toString().length+quote.length,before.toString().length+quote.length+64),left:Math.min(innerWidth-190,Math.max(8,rect.left)),top:Math.max(8,rect.top-47)})};
  let dragging=false;
  const clear=()=>setSel(null);
  const down=e=>{if(e.button===0&&content.current?.contains(e.target)){dragging=true;clear()}};
  const up=e=>{if(e.button===0&&dragging){dragging=false;readSelection()}};
  const changed=()=>{if(!dragging)readSelection()};
  const cancel=()=>{dragging=false;clear()};
  document.addEventListener('mousedown',down);window.addEventListener('mouseup',up);
  document.addEventListener('selectionchange',changed);window.addEventListener('blur',cancel);window.addEventListener('scroll',clear,true);
  return()=>{document.removeEventListener('mousedown',down);window.removeEventListener('mouseup',up);document.removeEventListener('selectionchange',changed);window.removeEventListener('blur',cancel);window.removeEventListener('scroll',clear,true)}},[]);
const article=useRef(null),sheetRef=useRef(null),toolbar=useRef(null);
useEffect(()=>trackReading(content.current.firstElementChild,'mlxt.reading.v1:'+user+':'+path),[user,path,ch.version]);
const isRead=b.readIds.includes(ch.id),quiz=useQuiz(path,user,isRead);
const [readIntro,setReadIntro]=useState(false),[marking,setMarking]=useState(false),[readError,setReadError]=useState('');
const qualified=!isRead&&quiz.state.streak?.length===5;
function dismissRead(){if(marking)return;setReadIntro(false);setReadError('');if(qualified)quiz.resetStreak()}
async function confirmRead(){if(marking)return;setMarking(true);setReadError('');try{await markRead();setReadIntro(false);notify('本章已标为已读')}catch(e){setReadError(e.message)}finally{setMarking(false)}}
const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 1023px)').matches),[sheet,setSheet]=useState(null);
const quizVisible=tab==='quiz'&&(!mobile||sheet==='tools');
useEffect(()=>{
  if(quizVisible&&aiReady&&!qualified&&!readIntro&&!quiz.state.drafts.choice&&!quiz.busy&&!quiz.error)quiz.next();
},[quizVisible,aiReady,qualified,readIntro,quiz.state.drafts.choice,quiz.busy,quiz.error,quiz.next]);
useEffect(()=>{const mq=matchMedia('(max-width: 1023px)');const change=()=>{setMobile(mq.matches);setSheet(null)};mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change)},[]);
useEffect(()=>{const el=sheetRef.current;if(!sheet||!el)return;el.showModal();return()=>el.close()},[sheet]);
function focusPanel(t){setTab(t);if(mobile)setSheet('tools')}
function locateQuote(note){
  const range=noteHits.current.find(entry=>entry.note.id===note.id)?.range ?? noteRanges(content.current,note,ch.version)[0];
  if(!range){notify('原文可能已修改，无法确定这条笔记的位置');return}
  if(mobile){sheetRef.current?.close();setSheet(null)}
  requestAnimationFrame(()=>{
    const rect=Array.from(range.getClientRects()).find(r=>r.width&&r.height);
    if(rect)window.scrollBy({top:rect.top-window.innerHeight*0.35,behavior:'instant'});
  });
}
useEffect(()=>{
  const list=noteList.current,card=targetCard.current;
  if(!jump||!list||!card)return;
  const gap=16,top=card.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(top<gap||top+card.offsetHeight>list.clientHeight-gap)list.scrollTop+=top-gap;
  card.focus({preventScroll:true});
  const flash=card.animate([
    {outline:'2px solid color-mix(in oklab, var(--color-primary) 60%, transparent)'},
    {outline:'2px solid transparent'}
  ],{duration:3000,easing:'linear'});
  return ()=>flash.cancel();
},[jump]);
function resetSel(){window.getSelection()?.removeAllRanges();setSel(null)}function send(q=prompt){if(!aiReady||busy||!q.trim())return;ask(q.trim(),quoted);setPrompt('');setQuoted('')}
const toolsPanel=(      <section ref={side} className="card flex-1 min-h-0 min-w-0 bg-base-100 lg:shadow-sm">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1 px-3 pt-2">
      <div role="tablist" aria-label="章节工具" className="tabs tabs-border">
        {toolTabs.map(([v,label,Icon],i)=><button key={v} id={'tab-'+v} role="tab" aria-selected={v===tab} aria-controls="reading-panel" tabIndex={v===tab?0:-1} className={'tab gap-1 px-2 '+(v===tab?'tab-active':'')} onClick={()=>setTab(v)} onKeyDown={e=>{const n=toolTabs.length;const j={Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[e.key];if(j!==undefined){e.preventDefault();const next=toolTabs[j][0];setTab(next);document.getElementById('tab-'+next)?.focus()}}}><Icon size={16}/>{label}</button>)}
      </div>
      {tab==='ai'&&(messages.length>0||chatWarning)&&<button type="button" className="btn btn-ghost btn-xs" onClick={()=>setConfirmClear(true)}>清除记录</button>}</div>
      {tab==='ai'&&chatWarning&&<p role="alert" className="px-4 py-1 text-xs text-error">{chatWarning}</p>}
      <div role="tabpanel" id="reading-panel" aria-labelledby={'tab-'+tab} className="flex min-h-0 flex-1 flex-col">
      {tab==='quiz'?<QuizPanel quiz={quiz} ready={aiReady} render={value=><Render text={value} book={b.id}/>}/>:tab==='notes'?<div ref={noteList} className="space-y-4 overflow-y-auto p-4">
        {notes.map(n=><NoteCard key={n.id} note={n} {...{user,remove}} onLocate={locateQuote} tone={toneOf(n.id)} targetRef={jump?.id===n.id?targetCard:undefined}><Render text={n.text} book={b.id}/></NoteCard>)}{!notes.length&&<Empty icon={Feather} title="等你落下第一笔">阅读时遇到有感触的文字，就把它留下。</Empty>}
      </div>:<><div className="chat-transcript min-h-0 flex-1 space-y-4 overflow-auto p-4" ref={thread}>
        {messages.map((m,i)=>m.role==='user'?(
          <div className="chat chat-end" key={i}><span className="sr-only">我的提问：</span>
            <div className="chat-bubble chat-bubble-primary min-w-0 max-w-[95%] p-4">
              {m.quote&&<blockquote className="mb-2 rounded-lg bg-white/10 px-3 py-2 text-xs leading-relaxed"><span className="line-clamp-3 whitespace-pre-wrap break-words">{m.quote}</span></blockquote>}
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
            </div>
          </div>
        ):(
          <div className="min-w-0" key={i}><span className="sr-only">助教回复：</span>
            {m.text?<Render text={m.text} book={b.id}/>:busy&&i===messages.length-1?<span className="flex items-center gap-2 text-base-content/60" role="status"><span className="loading loading-dots loading-sm"/><span className="sr-only">正在生成回答</span></span>:null}
          </div>
        ))}
      </div><form className="space-y-2 border-t border-base-300 p-3" onSubmit={e=>{e.preventDefault();send()}}>
        {quoted&&<div className="alert alert-soft py-2"><Quote size={14}/><span className="line-clamp-3 min-w-0 whitespace-pre-wrap break-words text-xs">{quoted}</span><button type="button" className="btn btn-circle btn-ghost btn-xs" aria-label="移除引用" onClick={()=>setQuoted('')}><X size={13}/></button></div>}
        <div className="relative">
          <textarea disabled={!aiReady} maxLength={4000} className="textarea w-full resize-none pb-12 pe-11 text-base lg:text-sm" rows="2" ref={input} aria-label="关于本章提问" placeholder={aiReady?'关于这一章，聊点什么…':'助教尚未配置'} value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key!=='Enter'||e.nativeEvent.isComposing)return;if(e.shiftKey||e.ctrlKey||e.metaKey){e.preventDefault();const el=e.currentTarget,s=el.selectionStart,t=el.selectionEnd;setPrompt(p=>p.slice(0,s)+'\n'+p.slice(t));requestAnimationFrame(()=>{el.selectionStart=el.selectionEnd=s+1})}else{e.preventDefault();send()}}}/>
          <button className="btn btn-sm btn-primary btn-square absolute bottom-2 right-2" disabled={!aiReady||busy||!prompt.trim()} aria-label="发送提问">{busy?<span className="loading loading-spinner loading-xs" aria-hidden="true"/>:<ArrowUp size={16}/>}</button>
        </div>
      </form></>}
      </div></section>);
return <div>
  <ReadingProgress host={progressHost} content={content} toolbar={toolbar} mobile={mobile}/>
  <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(16rem,1fr)]">
    <section ref={article} className="card min-w-0 bg-base-100 shadow-sm [&_:is(h1,h2,h3)]:scroll-mt-4"><div className="card-body gap-4 sm:p-8">
      <div className="flex items-center justify-between gap-3"><h1 className="card-title min-w-0 break-words text-2xl sm:text-3xl">{ch.title}</h1>
        <div className="flex shrink-0 items-center gap-1">{isRead&&<span className="badge badge-success badge-soft">已读</span>}<button aria-label="章节操作" className="btn btn-ghost btn-circle" popoverTarget="chapter-actions" style={{anchorName:'--chapter-actions'}}>⋯</button>
          <ul id="chapter-actions" popover="auto" className="dropdown dropdown-end menu w-36 rounded-box bg-base-100 shadow-md" style={{positionAnchor:'--chapter-actions'}}><li><button disabled={isRead} onClick={()=>{document.getElementById('chapter-actions').hidePopover();setReadIntro(true)}}>{isRead?'已标为已读':'标为已读'}</button></li></ul></div></div>
      <div ref={content} className="min-w-0 max-w-[44em] text-base [&_p]:leading-[1.8] [&_blockquote]:max-h-none [&_blockquote]:overflow-visible"><ChapterBody text={ch.body} book={b.id} lineNumbers/></div>
      <div className="divider my-1"/><footer className="card-actions justify-between">{index>0?<a className="btn btn-sm" href={'#/book/'+b.id+'/'+b.chapters[index-1].id}><ArrowLeft size={14}/>上一章</a>:<span/>}
        {index+1<b.chapters.length&&<a className="btn btn-sm btn-primary" href={'#/book/'+b.id+'/'+b.chapters[index+1].id}>下一章<ArrowRight size={14}/></a>}
      </footer></div></section>
    {!mobile&&<aside className="sticky top-20 flex h-[calc(100dvh-6rem)] min-w-0 flex-col gap-4"><ChapterOutline article={article} chapter={ch}/>{toolsPanel}</aside>}
  </div>
  {mobile&&<div ref={toolbar} className="sticky bottom-0 z-20 flex justify-center bg-base-100 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-sm"><div className="join">
    <button className="btn btn-sm join-item" onClick={()=>setSheet('outline')}>内容目录</button>{toolTabs.map(([v,label])=><button key={v} className="btn btn-sm join-item" onClick={()=>focusPanel(v)}>{v==='notes'?'本章笔记':label}</button>)}
  </div></div>}
  {mobile&&sheet&&<dialog ref={sheetRef} className="modal modal-bottom" aria-label={sheet==='outline'?'内容目录':'章节工具'} onCancel={()=>setSheet(null)}>
    <div className={'modal-box flex flex-col overflow-hidden px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] '+(sheet==='tools'?'h-[min(88dvh,44rem)]':'')}><button autoFocus className="btn btn-sm btn-ghost self-end" onClick={()=>setSheet(null)}>关闭</button>
    {sheet==='outline'?<ChapterOutline article={article} chapter={ch} onJump={()=>{sheetRef.current.close();setSheet(null)}}/>:toolsPanel}</div>
    <form method="dialog" className="modal-backdrop" onSubmit={e=>{e.preventDefault();setSheet(null)}}><button>关闭弹层</button></form>
  </dialog>}
  {sel&&!draft&&<div className="join fixed z-40 shadow-md" style={{left:sel.left,top:sel.top}} onPointerDown={e=>e.preventDefault()}>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setDraft(sel);setText('');setPub(true);resetSel()}}><PenLine size={14}/>写笔记</button>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setQuoted(sel.quote);resetSel();focusPanel('ai');requestAnimationFrame(()=>input.current?.focus({preventScroll:true}))}}><MessageCircleQuestion size={14}/>问 AI</button></div>}
  {draft&&<Modal title="写一条笔记" close={()=>setDraft(null)}><Excerpt preview>{draft.quote}</Excerpt>
    <fieldset className="fieldset"><label className="fieldset-legend" htmlFor="note">我的想法</label><textarea id="note" className="textarea w-full" rows="4" autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="记下想法，支持 Markdown 和 LaTeX 公式…"/>
      </fieldset>
    <div className="modal-action"><button className="btn" onClick={()=>setDraft(null)}>取消</button><button disabled={saving||!text.trim()} className="btn btn-primary" onClick={async()=>{setSaving(true);try{await add({quote:draft.quote,offset:draft.offset,prefix:draft.prefix,suffix:draft.suffix,version:ch.version,text:text.trim()});setDraft(null);focusPanel('notes');notify('笔记已保存')}catch(e){notify(e.message)}finally{setSaving(false)}}}>保存笔记</button></div></Modal>}
  {(readIntro||qualified)&&<Modal title={qualified?'要将本章标为已读吗？':'标为已读'} close={dismissRead}>
    <p>{qualified?'你已连续答对本章 5 道题。':'请先连续答对本章 5 道不同的题，再标为已读。'}</p>
    {readError&&<p role="alert" className="text-error">{readError}</p>}
    <div className="modal-action flex-wrap"><button disabled={marking} className="btn" onClick={dismissRead}>{qualified?'暂不标记':'取消'}</button>
      {qualified&&<button disabled={marking} className="btn btn-primary" onClick={confirmRead}>{marking?'保存中…':'标为已读'}</button>}
      {!qualified&&<button className="btn btn-primary" disabled={marking||!aiReady} onClick={()=>{setReadIntro(false);setReadError('');focusPanel('quiz')}}>去做题</button>}</div></Modal>}
  {confirmClear&&<Modal title="清除本章聊天记录？" close={()=>setConfirmClear(false)}>
    <p>只清除当前账号在此浏览器中与《{ch.title}》有关的对话，无法恢复。其他章节和笔记不受影响。</p>
    <div className="modal-action"><button className="btn" onClick={()=>setConfirmClear(false)}>取消</button>
      <button className="btn btn-error" onClick={()=>{const ok=clearChat();setConfirmClear(false);if(ok)notify('本章聊天记录已清除')}}>确认清除</button></div>
  </Modal>}
  </div>;
}

