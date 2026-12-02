const clamp=n=>Math.max(0,Math.min(1,n));
const guide=()=>(document.querySelector('header.sticky')?.getBoundingClientRect().bottom||0)+8;

function capture(root){
  const y=guide(),blocks=Array.from(root.children);
  const index=blocks.findIndex(el=>el.getBoundingClientRect().bottom>y);
  if(index<0||scrollY<1)return {pixels:scrollY};
  const block=blocks[index],box=block.getBoundingClientRect();
  const mark={index,pixels:scrollY,ratio:clamp((y-box.top)/Math.max(1,box.height)),gap:Math.max(0,box.top-y)};
  const hitY=Math.max(y,box.top)+2,x=box.left+3;
  const caret=document.caretPositionFromPoint?.(x,hitY);
  const hit=caret?null:document.caretRangeFromPoint?.(x,hitY);
  const node=caret?.offsetNode||hit?.startContainer,pos=caret?.offset??hit?.startOffset;
  if(node?.nodeType===3&&block.contains(node)&&node.length){
    const at=Math.min(pos,node.length-1),range=document.createRange();
    range.selectNodeContents(block);range.setEnd(node,at);mark.offset=range.toString().length;
    mark.quote=block.textContent.slice(mark.offset,mark.offset+40);
    range.setStart(node,at);range.setEnd(node,at+1);mark.dy=range.getBoundingClientRect().top-y;
  }
  return mark;
}

function align(root,m){
  let block=root.children[m.index],offset=m.offset;
  if(m.quote&&block?.textContent.slice(offset,offset+m.quote.length)!==m.quote){
    const match=[block,...root.children].find(el=>el?.textContent.includes(m.quote));
    if(match){block=match;offset=match.textContent.indexOf(m.quote)}else offset=null;
  }
  if(!block){window.scrollTo({top:m.pixels,behavior:'instant'});return}
  const box=block.getBoundingClientRect();let delta=box.top+box.height*m.ratio-guide()-m.gap;
  if(Number.isInteger(offset)){
    const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
    for(let node;node=walk.nextNode();){
      if(offset>=node.length){offset-=node.length;continue}
      const range=document.createRange();range.setStart(node,offset);range.setEnd(node,offset+1);
      const rect=range.getBoundingClientRect();if(rect.height)delta=rect.top-guide()-m.dy;break;
    }
  }
  if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
}

export function trackReading(root,key){
  if(!root)return;
  let mark,timer,frame,observer,stopTimer,dirty=false;
  try{mark=JSON.parse(localStorage.getItem(key));if(!Number.isFinite(mark?.pixels))mark=null}catch{mark=null}
  function save(){if(!dirty||mark)return;try{localStorage.setItem(key,JSON.stringify(capture(root)));dirty=false}catch{}}
  function scroll(){if(mark)return;dirty=true;if(!timer)timer=setTimeout(()=>{timer=0;save()},160)}
  function stop(){mark=null;observer?.disconnect();cancelAnimationFrame(frame);clearTimeout(stopTimer)}
  function correct(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(mark)align(root,mark)})}
  const events=['wheel','touchstart','pointerdown','keydown'];
  if(mark){align(root,mark);observer=new ResizeObserver(correct);observer.observe(root);document.fonts?.ready.then(()=>{if(mark)correct()});stopTimer=setTimeout(stop,3500)}
  for(const e of events)window.addEventListener(e,stop,{passive:true,capture:true});
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('pagehide',save);
  return ()=>{clearTimeout(timer);stop();for(const e of events)window.removeEventListener(e,stop,true);window.removeEventListener('scroll',scroll);window.removeEventListener('pagehide',save)};
}
