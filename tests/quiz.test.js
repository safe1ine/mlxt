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
  const upstream=createServer(async(req,res)=>{
    let text='';for await(const part of req)text+=part;seen=JSON.parse(text);calls++;
    const content=blocks??[{type:'tool_use',id:'tool_1',name:seen.tool_choice?.name,input:output}];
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
  output={...output,correct:9};assert.equal((await post(url,generate,cookie)).statusCode,502);
  output={type:'short',prompt:'如何从图中找到和向量？',reference:'从第一支箭尾连到第二支箭尖'};
  assert.deepEqual((await post(url,{action:'question',type:'short'},cookie)).json(),output);
  assert.deepEqual(seen.tools[0].input_schema.properties.type.enum,['short']);assert.deepEqual(seen.tools[0].input_schema.required,['type','prompt','reference']);
  const grade={action:'grade',prompt:output.prompt,reference:output.reference,answer:'连两个箭头尖'};
  output={correct:false,explanation:'你连的是两个终点，起点应是第一支箭尾。'};
  const beforeGrade=calls;assert.deepEqual((await post(url,grade,cookie)).json(),output);assert.equal(calls,beforeGrade+1);
  assert.equal(JSON.parse(seen.messages[0].content).answer,grade.answer);assert.equal(seen.tool_choice.name,'submit_quiz_verdict');
  assert.deepEqual(seen.tools.map(tool=>tool.name),['submit_quiz_verdict']);assert.equal(seen.tools[0].input_schema.properties.correct.type,'boolean');
  output={correct:true,explanation:'正确。'};assert.equal((await post(url,{...grade,answer:'从第一支箭尾连到第二支箭尖'},cookie)).json().correct,true);
  const call={type:'tool_use',name:'submit_quiz_verdict',input:output};
  for(const invalid of [[],[{type:'text',text:JSON.stringify(output)}],[{...call,name:'submit_quiz_question'}],[call,call],[{...call,input:{correct:'false',explanation:'错误类型'}}]]){
    blocks=invalid;const count=calls,response=await post(url,grade,cookie);assert.equal(response.statusCode,502);assert.equal(calls,count+1);assert.ok(!('correct' in response.json()));
  }
  assert.equal((await post(url,{...grade,answer:''},cookie)).statusCode,400);
  assert.deepEqual(db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(x=>x.name),['notes','read_chapters','sessions','users']);
});
