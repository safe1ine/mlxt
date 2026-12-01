import {Agent} from 'undici';

const dispatcher=new Agent({connect:{timeout:30_000}});
export const modelFetch=(url,options)=>fetch(url,{...options,dispatcher});
