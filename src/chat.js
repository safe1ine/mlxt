import {useState,useEffect,useRef} from 'react';
import {request} from './api';

function restore(key){
  try {
    const raw=localStorage.getItem(key);
    if(raw===null)return {messages:[]};
    const items=JSON.parse(raw);
    if(!Array.isArray(items)||!items.every(m=>m&&['user','ai'].includes(m.role)&&typeof m.text==='string'&&(m.quote==null||typeof m.quote==='string')))throw Error();
    return {messages:items.map(m=>m.pending?{...m,pending:false,failed:true,text:(m.text?m.text+'\n\n':'')+'上次回答未完成，可重新提问。'}:m)};
  }catch{return {messages:[],warning:'无法读取此设备的聊天记录。'}}
}

// Workspace 按用户、Reader 按章节重新挂载，每个实例仅持有自己的历史。
export function useChat(path,user){
  const key='xingxuetang.chat.v1:'+user+':'+path;
  const [initial]=useState(()=>restore(key));
  const [messages,setMessages]=useState(initial.messages),[warning,setWarning]=useState(initial.warning||''),[busy,setBusy]=useState(false);
  const latest=useRef(messages),controller=useRef(null),timer=useRef(null),dirty=useRef(false);
  function flush(){
    clearTimeout(timer.current);timer.current=null;
    if(!dirty.current)return;
    try{localStorage.setItem(key,JSON.stringify(latest.current));dirty.current=false;setWarning('')}
    catch{setWarning('浏览器存储不可用或空间不足，最新对话未保存。')}
  }
  function replace(items,immediate=false){
    latest.current=items;setMessages(items);dirty.current=true;
    if(immediate)flush();else if(timer.current===null)timer.current=setTimeout(flush,400);
  }
  function discard(){
    controller.current?.abort();controller.current=null;clearTimeout(timer.current);timer.current=null;dirty.current=false;
    latest.current=[];setMessages([]);setBusy(false);setWarning('');
  }
  function clear(){
    try{localStorage.removeItem(key)}catch{setWarning('无法清除本地记录，请检查浏览器存储权限。');return false}
    discard();return true;
  }
  useEffect(()=>{
    const syncClear=e=>{if(e.storageArea===localStorage&&(e.key===key||e.key===null)&&e.newValue===null)discard()};
    window.addEventListener('storage',syncClear);window.addEventListener('pagehide',flush);
    return ()=>{controller.current?.abort();flush();window.removeEventListener('pagehide',flush);window.removeEventListener('storage',syncClear)};
  },[key]);
  async function send(question,quote){
    if(controller.current)return;
    const ctrl=new AbortController();controller.current=ctrl;setBusy(true);
    const history=latest.current.filter((m,i,a)=>m.role==='ai'?!m.failed:a[i+1]?.role==='ai'&&!a[i+1].failed).slice(-8).map(m=>({role:m.role==='ai'?'assistant':'user',content:((m.quote?'引用原文：'+m.quote+'\n':'')+m.text).slice(0,6000)}));
    replace([...latest.current,{role:'user',text:question,quote},{role:'ai',text:'',pending:true}],true);
    const edit=(fn,immediate=false)=>{if(!ctrl.signal.aborted)replace([...latest.current.slice(0,-1),fn(latest.current.at(-1))],immediate)};
    try{
      const res=await request(path+'/chat',{method:'POST',body:JSON.stringify({requestId:crypto.randomUUID(),question,quote,history}),signal:ctrl.signal});
      const reader=res.body.getReader(),decoder=new TextDecoder();let buf='',ended=false;
      for(;;){const {done,value}=await reader.read();if(done)break;buf+=decoder.decode(value,{stream:true});const lines=buf.split('\n');buf=lines.pop();for(const line of lines){const e=JSON.parse(line);if(e.error)throw Error(e.error);if(e.done)ended=true;else if(e.text)edit(m=>({...m,text:m.text+e.text}))}}
      if(!ended)throw Error('回答中断，请重新提问');
      edit(m=>({...m,pending:false}),true);
    }catch(e){edit(m=>({...m,pending:false,failed:true,text:(m.text?m.text+'\n\n':'')+e.message}),true)}
    finally{if(controller.current===ctrl){controller.current=null;if(!ctrl.signal.aborted)setBusy(false)}}
  }
  return {messages,busy,send,clear,warning};
}

