export const quizText=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
export function validQuestion(q){
  if(!q||!quizText(q.prompt,1500))return false;
  if(q.type==='short')return quizText(q.reference,1500);
  return q.type==='choice'&&Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=4&&q.options.every(v=>quizText(v,600))&&new Set(q.options.map(v=>v.trim())).size===q.options.length&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length&&Array.isArray(q.reasons)&&q.reasons.length===q.options.length&&q.reasons.every(v=>quizText(v,1000));
}
export const validVerdict=v=>v&&typeof v.correct==='boolean'&&quizText(v.explanation,1500);

