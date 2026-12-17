import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from '../server/app.js';
import {openStore,account} from '../server/store.js';

test('测验需要本章访问权限，题目与解析来自 AI 且不入库',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'mlxt-quiz-')),books=join(dir,'books'),book=join(books,'math');
  const origin='http://localhost:3000',database=join(dir,'test.sqlite');
  mkdirSync(join(book,'assets'),{recursive:true});
  writeFileSync(join(book,'assets','cover.svg'),'<svg xmlns="http://www.w3.org/2000/svg"/>');
  writeFileSync(join(book,'01.md'),'# 向量\n\n向量加法采用首尾相接法。');
  writeFileSync(join(book,'book.json'),JSON.stringify({id:'math',title:'测试',cover:'cover.svg',chapters:[{id:'01',file:'01.md'}]}));
  let output,seen,blocks,calls=0;
  const queue=[];
  const upstream=createServer(async(req,res)=>{
    let text='';for await(const part of req)text+=part;seen=JSON.parse(text);calls++;
    const content=blocks??[{type:'tool_use',id:'tool_1',name:seen.tool_choice?.name,input:queue.shift()??output}];
    res.setHeader('content-type','application/json');res.end(JSON.stringify({stop_reason:'tool_use',content}));
  });
  upstream.listen(0,'127.0.0.1');await once(upstream,'listening');
  const ai={baseurl:'http://127.0.0.1:'+upstream.address().port,modelname:'fixture',apikey:''};
  const app=await build({server:{origin},storage:{database,books},session:{ttlDays:1},ai},{serveUI:false});
  const db=openStore(database);t.after(async()=>{await app.close();await new Promise(resolve=>upstream.close(resolve));db.close();rmSync(dir,{recursive:true,force:true})});
  const url='/api/books/math/chapters/01/quiz',generate={action:'question',type:'choice',previous:['旧题']};
  const post=(url,payload,cookie)=>app.inject({method:'POST',url,payload,headers:{origin,...(cookie?{cookie}:{})}});
  assert.equal((await post(url,generate)).statusCode,401);
  await account(db,'create','student','test-quiz-only');const login=await post('/api/auth/login',{username:'student',password:'test-quiz-only'});const cookie=login.headers['set-cookie'].split(';')[0];
  assert.equal((await post(url,generate,cookie)).statusCode,503);ai.apikey='test-only';
  assert.equal((await post(url.replace('/01/','/02/'),generate,cookie)).statusCode,404);
  output={type:'choice',prompt:'向量相加时如何放置箭头？',options:['首尾相接','让两条线垂直'],correct:0,reasons:['首尾相接得到合位移。','垂直不是加法的条件。']};
  assert.deepEqual((await post(url,generate,cookie)).json(),output);
  assert.equal(calls,1);assert.deepEqual(seen.tool_choice,{type:'tool',name:'submit_quiz_question',disable_parallel_tool_use:true});
  assert.deepEqual(seen.tools.map(tool=>tool.name),['submit_quiz_question']);assert.deepEqual(seen.tools[0].input_schema.properties.type.enum,['choice']);
  const material=JSON.parse(seen.messages[0].content);assert.deepEqual(material.previous,['旧题']);assert.match(material.material,/首尾相接法/);
  output={...output,prompt:'逆时针旋转 $\\varphi=\\dfrac{\\pi}{3}$ 后的坐标是？',
    options:['$(-\\sqrt{3}/2,1/2)$','$(0,1)$'],reasons:['由旋转公式得到。','这是原向量。']};
  queue.push({...output,prompt:'旋转 $\\varphi=dfrac{pi}{3}$ 后的坐标是？'});
  assert.deepEqual((await post(url,generate,cookie)).json(),output);
  assert.equal(calls,3);
  queue.push({...output,options:['$\\frac{1}{$','0']},{...output,reasons:['$\frac{1}{2}$','错误']});
  assert.equal((await post(url,generate,cookie)).statusCode,502);
  assert.equal(calls,5);
  output={...output,correct:9};assert.equal((await post(url,generate,cookie)).statusCode,502);
  output={type:'short',prompt:'如何从图中找到和向量？',reference:'从第一支箭尾连到第二支箭尖'};
  assert.equal((await post(url,generate,cookie)).statusCode,502);
  const before=calls;
  for(const payload of [{action:'question',type:'short'},{action:'grade',prompt:output.prompt,reference:output.reference,answer:'答案'}])assert.equal((await post(url,payload,cookie)).statusCode,400);
  assert.equal(calls,before);
  for(const invalid of [[],[{type:'text',text:'题目'}],[{type:'tool_use',name:'submit_quiz_verdict',input:output}]]){
    blocks=invalid;assert.equal((await post(url,generate,cookie)).statusCode,502);
  }
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(x=>x.name),['notes','read_chapters','sessions','users']);
});
