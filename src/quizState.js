import {validQuestion,validVerdict,quizText} from '../shared/quiz.js';

const modes=['choice','short'];
const fresh=()=>({mode:'choice',history:[],drafts:{choice:null,short:null}});
const validDraft=c=>validQuestion(c?.question)&&typeof c.draft==='string'&&(!c.feedback||validVerdict(c.feedback));
const validEntry=e=>e?.legacy===true?quizText(e.prompt,1500):validQuestion(e?.question)&&typeof e.answer==='string'&&validVerdict(e.verdict);
export const promptOf=e=>e.legacy?e.prompt:e.question.prompt;
export const passedCount=s=>s.history.filter(e=>e.legacy||e.verdict.correct).length;
export const withDraft=(s,cur)=>({...s,drafts:{...s.drafts,[s.mode]:cur}});
export function applyVerdict(s,verdict){
  const cur=s.drafts[s.mode];
  if(!verdict.correct)return {...withDraft(s,{...cur,feedback:verdict}),streak:[]};
  const streak=[...new Set([...(s.streak||[]),cur.question.prompt.trim()])].slice(-5);
  return {...withDraft(s,null),streak,history:[...s.history,{question:cur.question,answer:cur.draft,verdict}]};
}
export function restoreQuiz(key,oldKey){
  try{
    const raw=localStorage.getItem(key);
    if(raw!==null){
      const s=JSON.parse(raw);
      if(!modes.includes(s?.mode)||!Array.isArray(s.history)||!s.history.every(validEntry)||!s.drafts||!modes.every(m=>s.drafts[m]===null||(validDraft(s.drafts[m])&&s.drafts[m].question.type===m)))throw Error();
      return {state:{...s,mode:'choice',drafts:{choice:s.drafts.choice,short:null},streak:Array.isArray(s.streak)&&s.streak.every(p=>quizText(p,1500))?[...new Set(s.streak)].slice(-5):[]}};
    }
    const old=localStorage.getItem(oldKey),s=fresh();
    if(old!==null){
      const v=JSON.parse(old);
      if(!v||!Array.isArray(v.passed)||!v.passed.every(p=>quizText(p,1500))||(v.current!==null&&!validDraft(v.current)))throw Error();
      // 旧版本只存答对的题干，没有选项、作答或解析，不能补造。
      s.history=v.passed.map(prompt=>({legacy:true,prompt}));
      if(v.current?.question.type==='choice')s.drafts.choice=v.current;
    }
    return {state:{...s,streak:Array.isArray(s.streak)&&s.streak.every(p=>quizText(p,1500))?[...new Set(s.streak)].slice(-5):[]}};
  }catch{return {state:fresh(),warning:'此浏览器的测试记录无法读取。'}}
}
