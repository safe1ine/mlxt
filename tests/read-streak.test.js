import test from 'node:test';
import assert from 'node:assert/strict';
import {applyVerdict,withDraft} from '../src/quizState.js';

test('本章两种题型合计连续五道不同的题，判错清零，重复题不重复计数',()=>{
  let state={mode:'choice',history:[],drafts:{choice:null,short:null}};
  function answer(prompt,correct=true){
    state={...state,mode:state.mode==='choice'?'short':'choice'};
    state=applyVerdict(withDraft(state,{question:{type:state.mode,prompt},draft:'答案'}),{correct,explanation:'理由'});
  }
  answer('第一题');answer('第二题');answer('第三题',false);assert.equal(state.streak.length,0);
  for(const prompt of ['第三题','第四题','第四题','第五题','第六题'])answer(prompt);
  assert.equal(state.streak.length,4);answer('第七题');assert.equal(state.streak.length,5);
});
