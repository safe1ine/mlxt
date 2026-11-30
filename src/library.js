const markdown = import.meta.glob('./books/*/*.md',{eager:true,query:'?raw',import:'default'});
const illustrations = import.meta.glob('./books/*/assets/*.svg',{eager:true,query:'?url',import:'default'});
const catalogue = [
  {
    "id": "field",
    "title": "山野观察手记",
    "category": "自然科学",
    "desc": "走进林间，记录山野与四季的细微变化。",
    "en": "FIELD NOTES",
    "author": "醒学堂编辑室"
  },
  {
    "id": "design",
    "title": "设计的基本秩序",
    "category": "艺术设计",
    "desc": "从点、线与面，重新理解视觉构成。",
    "en": "FORM STUDIES",
    "author": "林间设计组"
  },
  {
    "id": "algorithm",
    "title": "算法的形状",
    "category": "计算机",
    "desc": "用图像和代码，看懂抽象问题背后的结构。",
    "en": "COMPUTING",
    "author": "醒学堂技术组"
  },
  {
    "id": "stars",
    "title": "夜空观察指南",
    "category": "自然科学",
    "desc": "以肉眼为起点，循着星光认识夜空。",
    "en": "NIGHT ATLAS",
    "author": "许星"
  },
  {
    "id": "city",
    "title": "城市漫步笔记",
    "category": "人文社科",
    "desc": "穿过街道与拱廊，阅读城市的日常纹理。",
    "en": "CITY WALKS",
    "author": "周远"
  },
  {
    "id": "plants",
    "title": "草木四时笺",
    "category": "自然科学",
    "desc": "跟随花叶的变化，写一份自己的物候历。",
    "en": "BOTANICAL DIARY",
    "author": "林知"
  }
];
export const asset = (id,file)=>illustrations['./books/'+id+'/assets/'+file];
export const books=catalogue.map((book,i)=>({...book,num:String(i+1).padStart(2,'0'),cover:asset(book.id,'封面.svg'),chapters:Object.entries(markdown).filter(([k])=>k.startsWith('./books/'+book.id+'/')).sort(([a],[b])=>a.localeCompare(b)).map(([k,raw])=>({id:k.split('/').pop().split('-')[0],title:raw.split('\n')[0].slice(2),body:raw.slice(raw.indexOf('\n')).trim()}))}));
export const people={lin:'林知',yu:'阿予'};
export const seedNotes=[{id:'seed',user:'yu',book:'field',ch:'01',quote:'观察并不始于辨认名字，而始于把眼前的事物看得更仔细。',text:'下次散步试试先描述，再翻图鉴。',public:true,time:0}];

