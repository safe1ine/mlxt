import fs from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export function config(){const c=JSON.parse(fs.readFileSync(resolve(root,'config/app.local.json'),'utf8')); const origin=new URL(c.server.origin); if(origin.origin!==c.server.origin||!['http:','https:'].includes(origin.protocol)||!Number.isInteger(c.session.ttlDays)||c.session.ttlDays<1||c.session.ttlDays>365)throw Error('站点来源或会话期限无效');return {...c,storage:{books:resolve(root,c.storage.books),database:resolve(root,c.storage.database)}}}

