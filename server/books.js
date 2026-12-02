import fs from 'node:fs';
import path from 'node:path';
import {digest} from './store.js';

const safeId=/^[A-Za-z0-9_-]+$/;

// 章节摘要在书架上直接展示，需去掉标题、图片和链接语法，只保留可读文本。
function previewOf(body){
  return body.split('\n')[0]
    .replace(/!\[[^\]]*\]\([^)]*\)/g,'')
    .replace(/\[([^\]]*)\]\([^)]*\)/g,'$1')
    .replace(/<[^>]+>/g,'')
    .replace(/^\s*#{1,6}\s*/,'')
    .replace(/^\s*>\s?/,'')
    .replace(/[*`]/g,'')
    .replace(/_([^_]+)_/g,'$1')
    .replace(/\s+/g,' ').trim().slice(0,120);
}

function loadBook(base,books){
  const regular=p=>{
    if(!fs.lstatSync(p).isFile())throw Error('非法内容文件：'+p);
    return p;
  };
  const m=JSON.parse(fs.readFileSync(regular(path.join(base,'book.json')),'utf8'));
  if(!safeId.test(m.id))throw Error('书籍 ID 不合法');
  if(books.has(m.id))throw Error('书籍 ID 重复：'+m.id);
  const hasGroups=Array.isArray(m.groups)&&m.groups.length>0;
  if(!hasGroups&&(!Array.isArray(m.chapters)||!m.chapters.length))throw Error('章节清单为空');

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
  const chapters=new Map(),ids=new Set();

  function chapterEntry(c){
    if(!c||typeof c!=='object')throw Error('章节配置无效');
    if(!safeId.test(c.id))throw Error('章节 ID 不合法：'+c.id);
    if(ids.has(c.id))throw Error('章节或分组 ID 重复：'+c.id);
    if(typeof c.file!=='string'||path.basename(c.file)!==c.file||!c.file.endsWith('.md'))throw Error('章节配置无效：'+c.file);
    const raw=fs.readFileSync(regular(path.join(base,c.file)),'utf8').replaceAll('\r\n','\n');
    const [heading,...lines]=raw.split('\n');
    if(!heading.startsWith('# '))throw Error('章节缺少标题：'+c.file);
    const title=heading.slice(2).trim();
    if(!title)throw Error('章节标题为空：'+c.file);
    const body=lines.join('\n').trim();
    ids.add(c.id);
    chapters.set(c.id,{id:c.id,title,body,version:digest(raw)});
    return {id:c.id,title,preview:previewOf(body)};
  }

  function groupEntry(g,depth){
    if(!g||typeof g!=='object')throw Error('分组配置无效');
    if(!safeId.test(g.id))throw Error('分组 ID 不合法：'+g.id);
    if(ids.has(g.id))throw Error('章节或分组 ID 重复：'+g.id);
    if(typeof g.title!=='string'||!g.title.trim()||/[\r\n]/.test(g.title))throw Error('分组标题不合法：'+g.id);
    ids.add(g.id);
    const hasChapters=Array.isArray(g.chapters)&&g.chapters.length>0;
    const hasGroups=Array.isArray(g.groups)&&g.groups.length>0;
    if(hasChapters===hasGroups)throw Error('分组必须且只能包含 chapters 或 groups：'+g.id);
    if(hasGroups){
      if(depth>=2)throw Error('最多支持两级分组：'+g.id);
      const groups=g.groups.map(x=>groupEntry(x,depth+1));
      return {id:g.id,title:g.title,groups,count:groups.reduce((n,x)=>n+x.count,0)};
    }
    const items=g.chapters.map(chapterEntry);
    return {id:g.id,title:g.title,chapters:items,count:items.length};
  }

  let groups=[];
  if(hasGroups){
    if(Array.isArray(m.chapters)&&m.chapters.length)throw Error('chapters 与 groups 不能同时配置');
    groups=m.groups.map(g=>groupEntry(g,1));
  }else{
    m.chapters.forEach(chapterEntry);
  }
  if(!chapters.size)throw Error('章节清单为空');

  const flat=[...chapters.values()].map(({id,title,body})=>({id,title,preview:previewOf(body)}));
  books.set(m.id,{
    summary,
    order:Number.isFinite(m.order)?m.order:books.size,
    assets,
    chapters,
    detail:{...summary,chapters:flat,...(groups.length?{groups}:{})}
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
