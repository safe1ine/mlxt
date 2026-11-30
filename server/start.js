import {config} from './config.js';
import {build} from './app.js';
const c=config(),app=await build(c);
for(const p of app.libraryProblems)console.warn('已跳过无效书籍目录 '+p.dir+'：'+p.error);
await app.listen({host:c.server.host,port:c.server.port});
console.log('茉莉学堂已启动：'+c.server.origin+(app.libraryProblems.length?'（'+app.libraryProblems.length+' 个目录被跳过）':''));
for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>app.close());
