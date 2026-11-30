import React,{useState,useRef,useEffect} from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github-dark.css';
import {ArrowLeft,ArrowRight,ArrowUp,BookOpen,NotebookPen,Sparkles,Globe2,LockKeyhole,PenLine,Quote,X,Feather} from 'lucide-react';
import {asset} from './library';
import {Modal,NoteCard,Empty,Excerpt,useSaved} from './shared';

function ChapterOutline({article,chapter,onJump}) {
  const [items,setItems]=useState([]),[active,setActive]=useState(0);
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
  function jump(index) {
    const heading=article.current.querySelectorAll('h1,h2,h3')[index];
    if(!heading)return;
    onJump?.();
    requestAnimationFrame(()=>{heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});setActive(index)});
  }
  return <nav aria-label="内容目录" className="card card-sm shrink-0 scroll-mt-4 bg-base-100 shadow-sm">
    <div className="card-body"><h2 className="card-title">内容目录</h2>
      <ul className="menu menu-sm max-h-[24dvh] w-full flex-nowrap overflow-y-auto">{items.map(({label,level},i)=><li key={i} className={level===3?'ps-6':level===2?'ps-3':''}>
        <button aria-current={active===i?'location':undefined} className={'break-words text-start '+(active===i?'bg-primary/10 text-primary font-semibold':'')} onClick={()=>jump(i)}>{label}</button>
      </li>)}</ul>
    </div></nav>;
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
      img:({src,alt})=><img className="w-full rounded-box" src={asset(book,decodeURIComponent(src||'').split('/').pop())} alt={alt} loading="lazy"/>,
      a:({href,children})=><a className="link link-primary" href={href?.startsWith('assets/')?asset(book,decodeURIComponent(href).split('/').pop()):href} target="_blank" rel="noreferrer">{children}</a>
    }}>{text}</Markdown>
  </div>;
}
function answer(ch,prompt,quoted){const chunks=ch.body.split('\n\n');const intro=chunks[0],body=chunks.filter((p,i)=>i&&chunks[i-1].startsWith('## '));const exercise=chunks.find(x=>x.startsWith('> '))?.slice(2);if(quoted)return '你标出的这段是：\n\n> '+quoted+'\n\n可以把它和本章的观察重点对照起来：'+body[0]+'\n\n**试着想想：** 你能用自己的例子说明这段话吗？';if(/练习|实践|试试/.test(prompt))return '**本章练习**\n\n'+exercise+'\n\n完成后，可以选中相关原文，把自己的答案记在旁边。';if(/代码|公式|复杂度/.test(prompt)&&ch.body.includes('```'))return '这一章用二分查找说明折半过程。\n\n'+chunks.find(p=>p.startsWith('```'))+'\n\n每次排除一半候选元素，因此时间复杂度为 $O(\\log n)$。';if(/概括|重点|总结/.test(prompt))return '**《'+ch.title+'》的重点**\n\n'+intro+'\n\n'+body.map((p,i)=>String(i+1)+'. '+p).join('\n');const terms=prompt.match(/[一-鿿]{2,}|[a-z]+/gi)||[];const related=body.find(p=>terms.some(t=>Array.from({length:t.length-1},(_,i)=>t.slice(i,i+2)).some(t=>p.includes(t))));return related?'**本章相关段落**\n\n> '+related+'\n\n这是根据关键词找到的原文摘录。你可以继续选择一段原文，或者查看本章练习。':'当前是本地演示，不能自由推理。关于《'+ch.title+'》，我可以帮你概括本章、摘录相关原文，或给出本章练习。\n\n**阅读线索：** '+intro}
function noteRanges(root,notes){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node,all='',nodes=[];while(node=walker.nextNode()){nodes.push([all.length,node]);all+=node.textContent}return notes.flatMap(n=>{let start=n.offset;if(start==null||all.slice(start,start+n.quote.length)!==n.quote){start=all.indexOf(n.quote);if(start<0||all.indexOf(n.quote,start+1)>=0)return []}const end=start+n.quote.length;const a=nodes.find(([off,t])=>off+t.length>start),b=nodes.find(([off,t])=>off+t.length>=end);if(!a||!b)return [];const r=new Range();r.setStart(a[1],start-a[0]);r.setEnd(b[1],end-b[0]);return [r]})}
export default function Reader({b,ch,user,notes,add,update,remove,notify}){const [tab,setTab]=useState('ai');const [sel,setSel]=useState(null);const [draft,setDraft]=useState(null);const [text,setText]=useState('');const [pub,setPub]=useState(true);const [prompt,setPrompt]=useState('');const [quoted,setQuoted]=useState('');const [messages,setMessages]=useSaved('chat.'+user+'.'+b.id+'.'+ch.id,[]);const content=useRef(null),input=useRef(null),thread=useRef(null),side=useRef(null);const index=b.chapters.indexOf(ch);const noteKey=notes.map(n=>n.id).join(',');useEffect(()=>{if(!globalThis.CSS?.highlights||!globalThis.Highlight)return;const r=noteRanges(content.current,notes);CSS.highlights.set('annotations',new Highlight(...r));return()=>CSS.highlights.delete('annotations')},[noteKey]);useEffect(()=>{if(thread.current)thread.current.scrollTop=thread.current.scrollHeight},[messages,tab]);useEffect(()=>{const readSelection=()=>{const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount||!content.current?.contains(s.anchorNode)||!content.current.contains(s.focusNode)){setSel(null);return}const r=s.getRangeAt(0),rect=r.getBoundingClientRect();const quote=r.toString();if(!quote.trim())return;const before=r.cloneRange();before.selectNodeContents(content.current);before.setEnd(r.startContainer,r.startOffset);setSel({quote,offset:before.toString().length,left:Math.min(innerWidth-190,Math.max(8,rect.left)),top:Math.max(8,rect.top-47)})};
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
function resetSel(){window.getSelection()?.removeAllRanges();setSel(null)}function send(q=prompt){if(!q.trim())return;const question=q.trim();setMessages(prev=>[...prev,{role:'user',text:question,quote:quoted},{role:'ai',text:answer(ch,question,quoted)}]);setPrompt('');setQuoted('')}
const toolsPanel=(      <section ref={side} className="card flex-1 min-h-0 min-w-0 bg-base-100 lg:shadow-sm">
      <div role="tablist" aria-label="章节工具" className="tabs tabs-border shrink-0 px-3 pt-2">
        {[['ai','AI 伴读',Sparkles],['notes','笔记 · '+notes.length,NotebookPen]].map(([v,label,Icon])=><button key={v} id={'tab-'+v} role="tab" aria-selected={v===tab} aria-controls="reading-panel" tabIndex={v===tab?0:-1} className={'tab gap-2 '+(v===tab?'tab-active':'')} onClick={()=>setTab(v)} onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?'ai':e.key==='End'?'notes':v==='ai'?'notes':'ai';setTab(next);document.getElementById('tab-'+next)?.focus()}}}><Icon size={16}/>{label}</button>)}
      </div>
      <div role="tabpanel" id="reading-panel" aria-labelledby={'tab-'+tab} className="flex min-h-0 flex-1 flex-col">
      {tab==='notes'?<div className="space-y-4 overflow-y-auto p-4"><h3 className="card-title">本章笔记</h3><p className="text-sm text-base-content/70">选中原文即可添加笔记。公开笔记对书房成员可见。</p>
        {notes.map(n=><NoteCard key={n.id} note={n} {...{user,update,remove}}/>)}{!notes.length&&<Empty icon={Feather} title="等你落下第一笔">阅读时遇到有感触的文字，就把它留下。</Empty>}
      </div>:<><div className="min-h-0 flex-1 space-y-4 overflow-auto p-4" ref={thread}>
        <div className="flex items-center gap-2"><Sparkles className="text-primary" size={20}/><h3 className="card-title">和这一章聊聊</h3></div><p className="text-xs text-base-content/65">当前章节：{ch.title}</p><p className="text-sm">从本章的重点开始，或选中原文再提问。对话仅自己可见。</p>
        <div className="flex flex-wrap gap-2">{['概括本章重点',ch.body.includes('```')?'解释代码和公式':'给我一个阅读练习'].map(q=><button className="btn btn-sm btn-soft btn-primary" onClick={()=>send(q)} key={q}>{q}<ArrowRight size={13}/></button>)}</div>
        {messages.map((m,i)=><div className={'chat '+(m.role==='user'?'chat-end':'chat-start')} key={i}><div className="chat-header">{m.role==='ai'?'醒学堂伴读 · 模拟回复':'我'}</div>
          <div className={'chat-bubble min-w-0 max-w-[95%] '+(m.role==='user'?'chat-bubble-primary':'')}>{m.quote&&<Excerpt>{m.quote}</Excerpt>}{m.role==='user'?<p className="whitespace-pre-wrap break-words">{m.text}</p>:<Render text={m.text} book={b.id}/>}</div></div>)}
      </div><form className="space-y-2 border-t border-base-300 p-3" onSubmit={e=>{e.preventDefault();send()}}>
        {quoted&&<div className="alert alert-soft py-2"><Quote size={14}/><span className="line-clamp-2 break-all text-xs">{quoted}</span><button type="button" className="btn btn-circle btn-ghost btn-xs" aria-label="移除引用" onClick={()=>setQuoted('')}><X size={13}/></button></div>}
        <textarea className="textarea w-full resize-none text-base lg:text-sm" rows="2" ref={input} aria-label="关于本章提问" placeholder="关于这一章，聊点什么…" value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
        <div className="flex items-center justify-between gap-2"><small className="text-xs text-base-content/65">本地模拟回答 · 未连接 AI 服务</small><button className="btn btn-sm btn-primary btn-square" disabled={!prompt.trim()} aria-label="发送提问"><ArrowUp size={16}/></button></div>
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
    <button className="btn join-item" onClick={()=>setSheet('outline')}>内容目录</button><button className="btn join-item" onClick={()=>focusPanel('ai')}>AI 伴读</button><button className="btn join-item" onClick={()=>focusPanel('notes')}>本章笔记</button>
  </div></div>}
  {mobile&&sheet&&<dialog ref={sheetRef} className="modal modal-bottom" aria-label={sheet==='outline'?'内容目录':'章节工具'} onCancel={()=>setSheet(null)}>
    <div className={'modal-box flex flex-col overflow-hidden px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] '+(sheet==='tools'?'h-[min(88dvh,44rem)]':'')}><button autoFocus className="btn btn-sm btn-ghost self-end" onClick={()=>setSheet(null)}>关闭</button>
    {sheet==='outline'?<ChapterOutline article={article} chapter={ch} onJump={()=>{sheetRef.current.close();setSheet(null)}}/>:toolsPanel}</div>
    <form method="dialog" className="modal-backdrop" onSubmit={e=>{e.preventDefault();setSheet(null)}}><button>关闭弹层</button></form>
  </dialog>}
  {sel&&!draft&&<div className="join fixed z-40 shadow-md" style={{left:sel.left,top:sel.top}} onPointerDown={e=>e.preventDefault()}>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setDraft(sel);setText('');setPub(true);resetSel()}}><PenLine size={14}/>写笔记</button>
    <button className="btn btn-sm btn-neutral join-item" onClick={()=>{setQuoted(sel.quote);resetSel();focusPanel('ai');requestAnimationFrame(()=>input.current?.focus({preventScroll:true}))}}><Sparkles size={14}/>问 AI</button></div>}
  {draft&&<Modal title="写一条笔记" close={()=>setDraft(null)}><Excerpt>{draft.quote}</Excerpt>
    <fieldset className="fieldset"><label className="fieldset-legend" htmlFor="note">我的想法</label><textarea id="note" className="textarea w-full" rows="4" autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="记下此刻的想法…"/>
      <label className="label mt-2"><input type="checkbox" className="toggle toggle-primary toggle-sm" checked={pub} onChange={e=>setPub(e.target.checked)}/>{pub?<Globe2 size={14}/>:<LockKeyhole size={14}/>} {pub?'公开 · 书房成员可见':'私密 · 仅自己可见'}</label></fieldset>
    <div className="modal-action"><button className="btn" onClick={()=>setDraft(null)}>取消</button><button disabled={!text.trim()} className="btn btn-primary" onClick={()=>{add({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),user,book:b.id,ch:ch.id,quote:draft.quote,offset:draft.offset,text:text.trim(),public:pub,time:Date.now()});setDraft(null);focusPanel('notes');notify('笔记已保存')}}>保存笔记</button></div></Modal>}
  </div>;
}

