import Fastify from 'fastify';import cookie from '@fastify/cookie';import rateLimit from '@fastify/rate-limit';import staticFiles from '@fastify/static';import {randomBytes,randomUUID} from 'node:crypto';import {createReadStream} from 'node:fs';import {extname,join} from 'node:path';
import {root} from './config.js';import {openStore,digest,matches} from './store.js';import {library} from './books.js';import {chat,aiReady} from './chat.js';
import {quiz} from './quiz.js';
import {initReadProgress} from './store.js';
const fail=(code,message)=>{throw Object.assign(new Error(message),{statusCode:code})};
const chapterPath='/books/:book/chapters/:ch';
export async function build(c,{serveUI=true}={}){
 const books=library(c.storage.books),db=openStore(c.storage.database),app=Fastify({logger:false,bodyLimit:128*1024,trustProxy:true});app.libraryProblems=books.problems;
 app.addHook('onClose',()=>db.close());await app.register(cookie);await app.register(rateLimit,{global:false});
 initReadProgress(db);
 app.setErrorHandler((err,req,reply)=>{const code=err.statusCode||500;reply.code(code).send({error:code>=500?'服务暂不可用':code===429?'请求过于频繁，请稍后再试':err.message})});
 const cookieOpts={httpOnly:true,sameSite:'lax',secure:c.server.origin.startsWith('https:'),path:'/'};
 const getBook=req=>books.get(req.params.book)||fail(404,'书籍不存在');const chapter=req=>getBook(req).chapters.get(req.params.ch)||fail(404,'章节不存在');
 await app.register(async api=>{
 api.decorateRequest('user',null);api.addHook('onRequest',async(req,reply)=>{reply.header('cache-control','private, no-store').header('x-content-type-options','nosniff');if(!['GET','HEAD'].includes(req.method)&&req.headers.origin!==c.server.origin)fail(403,'请求来源不受信任');if(req.routeOptions.url==='/api/auth/login')return;const token=req.cookies.sid;if(!token)fail(401,'请先登录');req.user=db.prepare('SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user WHERE token=? AND expires>? AND disabled=0').get(digest(token),Date.now());if(!req.user)fail(401,'登录已过期')});
 api.post('/auth/login',{config:{rateLimit:{max:10,timeWindow:'1 minute'}}},async(req,reply)=>{const {username,password}=req.body||{};if(typeof username!=='string'||typeof password!=='string'||password.length>256)fail(400,'登录参数无效');const row=db.prepare('SELECT * FROM users WHERE username=?').get(username);const ok=await matches(password,row?.password||'0'.repeat(32)+':'+'0'.repeat(64));if(!row||!ok||!db.prepare('SELECT id FROM users WHERE id=? AND password=? AND disabled=0').get(row.id,row.password))fail(401,'账号或密码错误');const token=randomBytes(32).toString('hex'),ttl=c.session.ttlDays*86400;db.prepare('DELETE FROM sessions WHERE expires<=? OR token=?').run(Date.now(),digest(req.cookies.sid||''));db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),row.id,Date.now()+ttl*1000);reply.setCookie('sid',token,{...cookieOpts,maxAge:ttl});return {id:row.id,username:row.username,aiReady:aiReady(c.ai)}});
 api.get('/auth/me',async req=>({...req.user,aiReady:aiReady(c.ai)}));api.post('/auth/logout',async(req,reply)=>{db.prepare('DELETE FROM sessions WHERE token=?').run(digest(req.cookies.sid));return reply.clearCookie('sid',cookieOpts).code(204).send()});
 api.get('/books',async()=>[...books.values()].sort((a,b)=>a.order-b.order).map(b=>({...b.summary,chapterCount:b.chapters.size})));
 api.get('/books/:book',async req=>{
   const book=getBook(req),otherReaders=Object.create(null);
   const rows=db.prepare('SELECT r.ch,u.username FROM read_chapters r JOIN users u ON u.id=r.user WHERE r.book=? AND r.user<>? AND u.disabled=0 ORDER BY r.ch,u.username').all(req.params.book,req.user.id);
   for(const {ch,username} of rows)if(book.chapters.has(ch))(otherReaders[ch]??=[]).push(username);
   return {...book.detail,otherReaders};
 });api.get(chapterPath,async req=>chapter(req));
 api.get('/read-progress',async req=>db.prepare('SELECT book,ch FROM read_chapters WHERE user=?').all(req.user.id).filter(r=>books.get(r.book)?.chapters.has(r.ch)));
 api.put(chapterPath+'/read',async(req,reply)=>{chapter(req);db.prepare('INSERT INTO read_chapters(user,book,ch) VALUES(?,?,?) ON CONFLICT DO NOTHING').run(req.user.id,req.params.book,req.params.ch);return reply.code(204).send()});
 api.get('/books/:book/assets/*',async(req,reply)=>{const file=getBook(req).assets.get(req.params['*']);if(!file)fail(404,'附件不存在');const types={'.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf'};const type=types[extname(file).toLowerCase()];if(!type)reply.header('content-disposition','attachment');return reply.header('content-security-policy',"sandbox; default-src 'none'; style-src 'unsafe-inline'").type(type||'application/octet-stream').send(createReadStream(file))});
 const select='SELECT n.*,u.username AS author FROM notes n JOIN users u ON u.id=n.user';const note=row=>({...row,public:Boolean(row.public)});
 api.get(chapterPath+'/notes',async req=>{chapter(req);return db.prepare(select+' WHERE book=? AND ch=? ORDER BY time DESC').all(req.params.book,req.params.ch).map(note)});
 api.post(chapterPath+'/notes',async(req,reply)=>{const ch=chapter(req),{quote,text,offset,prefix='',suffix='',version}=req.body||{};if(version!==ch.version)fail(409,'章节已更新，请刷新后重新选择');if(typeof quote!=='string'||!quote.trim()||quote.length>8000||typeof text!=='string'||!text.trim()||text.length>8000||!Number.isSafeInteger(offset)||offset<0||[prefix,suffix].some(x=>typeof x!=='string'||x.length>100))fail(400,'笔记或选区无效');const id=randomUUID();db.prepare('INSERT INTO notes(id,user,book,ch,quote,text,public,offset,prefix,suffix,version,time) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(id,req.user.id,req.params.book,ch.id,quote,text.trim(),1,offset,prefix,suffix,version,Date.now());reply.code(201);return note(db.prepare(select+' WHERE n.id=?').get(id))});
 // 所有笔记公开，不再提供可见性切换。
 api.delete('/notes/:id',async(req,reply)=>{if(!db.prepare('DELETE FROM notes WHERE id=? AND user=?').run(req.params.id,req.user.id).changes)fail(404,'笔记不存在');return reply.code(204).send()});
 api.post(chapterPath+'/quiz',{config:{rateLimit:{max:20,timeWindow:'1 minute'}}},async(req,reply)=>quiz(req,reply,c.ai,chapter(req)));
 // 只短期记住请求标识，避免网络重发造成重复计费；不缓存任何问答。
 const recent=new Map();
 api.post(chapterPath+'/chat',{config:{rateLimit:{max:20,timeWindow:'1 minute'}}},async(req,reply)=>{
   const ch=chapter(req),id=req.body?.requestId;
   if(id!==undefined){
     if(typeof id!=='string'||!/^[-a-zA-Z0-9]{1,64}$/.test(id))fail(400,'请求标识无效');
     const now=Date.now(),key=req.user.id+':'+id;
     for(const [k,expires] of recent){if(expires>now)break;recent.delete(k)}
     if(recent.has(key))fail(409,'这次提问已经发送');recent.set(key,now+120000);
   }
   return chat(req,reply,c.ai,ch);
 });
 },{prefix:'/api'});
 if(serveUI)await app.register(staticFiles,{root:join(root,'dist'),wildcard:true});return app;
}

