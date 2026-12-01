import test from 'node:test';
import assert from 'node:assert/strict';
import {applyVerdict,restoreQuiz,passedCount,withDraft} from '../src/quizState.js';

test('答错保留原题和解析；刷新后答对才归档，不影响旧记录或其他题型草稿',()=>{
  const question={type:'short',prompt:'什么是位移？',reference:'位置的变化'};
  const choice={type:'choice',prompt:'哪个是向量？',options:['速度','温度'],correct:0,reasons:['有方向','没有方向']};
  const store=new Map([['old',JSON.stringify({mode:'mixed',passed:['旧题'],current:{question,draft:'距离',feedback:null}})]]);
  const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null}});
  try{
    const {state}=restoreQuiz('new','old');assert.equal(state.mode,'short');assert.equal(passedCount(state),1);assert.ok(state.history[0].legacy);
    state.drafts.choice={question:choice,draft:'0'};
    const incorrect={correct:false,explanation:'位移需要方向。'};const after=applyVerdict(state,incorrect);
    assert.deepEqual(after.history,state.history);assert.deepEqual(after.drafts.short,{question,draft:'距离',feedback:incorrect});assert.equal(after.drafts.choice.draft,'0');
    store.set('new',JSON.stringify(after));const resumed=restoreQuiz('new','old').state;
    const correct={correct:true,explanation:'有方向'};const next=applyVerdict(withDraft(resumed,{...resumed.drafts.short,draft:'位置的变化'}),correct);
    assert.equal(next.drafts.short,null);assert.deepEqual(next.history[1],{question,answer:'位置的变化',verdict:correct});assert.equal(next.history.length,2);
    store.set('new',JSON.stringify(next));assert.deepEqual(restoreQuiz('new','old').state,next);assert.equal(passedCount(next),2);
  }finally{if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage}
});
