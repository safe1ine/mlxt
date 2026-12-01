import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {library} from '../server/books.js';

function fixture(book){
  const root=mkdtempSync(join(tmpdir(),'xgg-'));
  const dir=join(root,book.id);
  mkdirSync(join(dir,'assets'),{recursive:true});
  writeFileSync(join(dir,'assets','cover.svg'),'<svg xmlns="http://www.w3.org/2000/svg"/>');
  const files=new Set();
  const walk=items=>{for(const x of items||[]){if(x.file)files.add(x.file);walk(x.chapters);walk(x.groups)}};
  walk(book.groups); walk(book.chapters);
  for(const file of files)writeFileSync(join(dir,file),'# '+file.replace('.md','')+'\n\n正文内容。');
  writeFileSync(join(dir,'book.json'),JSON.stringify({...book,cover:'cover.svg'}));
  return {root,dir};
}

const chapter=(id)=>({id,file:id+'.md'});

test('一级分组按顺序展开叶子章节',()=>{
  const {root}=fixture({id:'one',title:'一级',desc:'',order:0,groups:[
    {id:'front',title:'开始之前',chapters:[chapter('00'),chapter('01')]},
    {id:'body',title:'正文',chapters:[chapter('02')]}
  ]});
  const b=library(root).get('one');
  assert.deepEqual(b.detail.chapters.map(x=>x.id),['00','01','02']);
  assert.equal(b.detail.groups.length,2);
  assert.equal(b.detail.groups[0].count,2);
  assert.equal(b.detail.groups[1].chapters[0].id,'02');
  rmSync(root,{recursive:true,force:true});
});

test('两级分组保留树结构并展开叶子章节',()=>{
  const {root}=fixture({id:'two',title:'两级',desc:'',order:0,groups:[
    {id:'part',title:'大章',groups:[
      {id:'sec',title:'中章',chapters:[chapter('00'),chapter('01')]}
    ]}
  ]});
  const b=library(root).get('two');
  assert.deepEqual(b.detail.chapters.map(x=>x.id),['00','01']);
  assert.equal(b.detail.groups[0].count,2);
  assert.equal(b.detail.groups[0].groups[0].title,'中章');
  assert.equal(b.detail.groups[0].groups[0].chapters[1].id,'01');
  rmSync(root,{recursive:true,force:true});
});

test('超过两级分组会被拒绝',()=>{
  const {root}=fixture({id:'deep',title:'过深',desc:'',order:0,groups:[
    {id:'a',title:'A',groups:[{id:'b',title:'B',groups:[{id:'c',title:'C',chapters:[chapter('00')]}]}]}
  ]});
  const lib=library(root);
  assert.equal(lib.has('deep'),false);
  assert.match(lib.problems[0].error,/两级/);
  rmSync(root,{recursive:true,force:true});
});

test('扁平 chapters 仍可加载',()=>{
  const {root}=fixture({id:'flat',title:'扁平',desc:'',order:0,chapters:[chapter('00'),chapter('01')]});
  const b=library(root).get('flat');
  assert.deepEqual(b.detail.chapters.map(x=>x.id),['00','01']);
  assert.equal(b.detail.groups,undefined);
  rmSync(root,{recursive:true,force:true});
});
