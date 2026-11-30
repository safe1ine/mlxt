import fs from 'node:fs';
import path from 'node:path';
import {digest} from './store.js';

const safeId=/^[A-Za-z0-9_-]+$/;

function loadBook(base,books){
  const regular=p=>{
    if(!fs.lstatSync(p).isFile())throw Error('非法内容文件：'+p);
    return p;
  };
  const m=JSON.parse(fs.readFileSync(regular(path.join(base,'book.json')),'utf8'));
  if(!safeId.test(m.id))throw Error('书籍 ID 不合法');
  if(books.has(m.id))throw Error('书籍 ID 重复：'+m.id);
  if(!Array.isArray(m.chapters)||!m.chapters.length)throw Error('章节清单为空');

  const assets=new Map();
  function scan(folder,prefix){
    if(!fs.lstatSync(folder).isDirectory())throw Error('附件目录无效');
    for(const f of fs.readdirSync(folder,{withFileTypes:true})){
      const key=prefix+f.name,p=path.join(folder,f.name);
      if(f.isDirectory())scan(p,key+'/');
      else assets.set(key,regular(p));
    }
  }
  scan(path.join(base,'assets'),'');
  if(typeof m.cover!=='string'||!assets.has(m.cover))throw Error('缺失封面：'+m.cover);

  const summary={
    id:m.id,
    title:m.title,
    desc:m.desc,
    cover:'/api/books/'+m.id+'/assets/'+m.cover.split('/').map(encodeURIComponent).join('/')
  };
  const chapters=new Map();
  for(const c of m.chapters){
    if(!safeId.test(c.id))throw Error('章节 ID 不合法：'+c.id);
    if(chapters.has(c.id))throw Error('章节 ID 重复：'+c.id);
    if(path.basename(c.file)!==c.file||!c.file.endsWith('.md'))throw Error('章节配置无效：'+c.file);
    const raw=fs.readFileSync(regular(path.join(base,c.file)),'utf8').replaceAll('\r\n','\n');
    const [heading,...lines]=raw.split('\n');
    if(!heading.startsWith('# '))throw Error('章节缺少标题：'+c.file);
    const body=lines.join('\n').trim();
    chapters.set(c.id,{id:c.id,title:heading.slice(2),body,version:digest(raw)});
  }
  books.set(m.id,{
    summary,
    order:Number.isFinite(m.order)?m.order:books.size,
    assets,
    chapters,
    detail:{...summary,chapters:[...chapters.values()].map(({id,title,body})=>({id,title,preview:body.split('\n')[0].slice(0,120)}))}
  });
}

// 单本书数据不合法时只跳过该本，并在 problems 中给出原因，避免拖垮整个服务。
export function library(root){
  const books=new Map(),problems=[];
  for(const dir of fs.readdirSync(root,{withFileTypes:true})){
    if(!dir.isDirectory())continue;
    try{loadBook(path.join(root,dir.name),books)}
    catch(e){problems.push({dir:dir.name,error:e.message})}
  }
  books.problems=problems;
  return books;
}
