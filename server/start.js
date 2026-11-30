import {config} from './config.js';import {build} from './app.js';const c=config(),app=await build(c);await app.listen({host:c.server.host,port:c.server.port});console.log('醒学堂已启动：'+c.server.origin);for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>app.close());

