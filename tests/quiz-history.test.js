import test from 'node:test';
import assert from 'node:assert/strict';
import {applyVerdict,restoreQuiz,passedCount,withDraft} from '../src/quizState.js';

test('旧问答模式恢复到选择题，保留历史和草稿，答错可重试',()=>{
  const question={type:'short',prompt:'什么是位移？',reference:'位置的变化'};
  const choice={type:'choice',prompt:'哪个是向量？',options:['速度','温度'],correct:0,reasons:['有方向','没有方向']};
  const store=new Map([['old',JSON.stringify({mode:'mixed',passed:['旧题'],current:{question,draft:'距离',feedback:null}})]]);
  const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null}});
  try{
    const {state}=restoreQuiz('new','old');assert.equal(state.mode,'choice');assert.equal(state.drafts.choice,null);assert.ok(state.history[0].legacy);
    const correct={correct:true,explanation:'有方向'},incorrect={correct:false,explanation:'没有方向'};
    const history=[...state.history,{question,answer:'位置的变化',verdict:correct}];
    store.set('new',JSON.stringify({mode:'short',history,streak:[question.prompt],drafts:{short:{question,draft:'距离'},choice:{question:choice,draft:'1'}}}));
    const resumed=restoreQuiz('new','old').state;
    assert.equal(resumed.mode,'choice');assert.deepEqual(resumed.history,history);assert.deepEqual(resumed.streak,[question.prompt]);assert.equal(resumed.drafts.choice.draft,'1');
    const wrong=applyVerdict(resumed,incorrect);assert.deepEqual(wrong.history,history);assert.deepEqual(wrong.drafts.choice.feedback,incorrect);
    const next=applyVerdict(withDraft(wrong,{...wrong.drafts.choice,draft:'0'}),correct);
    assert.equal(next.drafts.choice,null);assert.deepEqual(next.history[2],{question:choice,answer:'0',verdict:correct});
    store.set('new',JSON.stringify(next));assert.deepEqual(restoreQuiz('new','old').state,next);assert.equal(passedCount(next),3);
  }finally{if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage}
});
