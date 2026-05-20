(()=>{
  const data=Array.isArray(window.QUIZ_DATA)?window.QUIZ_DATA:[];
  const $=id=>document.getElementById(id);
  const appTitle=$('appTitle'),menuScreen=$('menuScreen'),quizScreen=$('quizScreen'),resultScreen=$('resultScreen'),startNo=$('startNo'),endNo=$('endNo'),rangeInfo=$('rangeInfo'),startBtn=$('startBtn'),backMenuBtn=$('backMenuBtn'),resultMenuBtn=$('resultMenuBtn'),retryBtn=$('retryBtn'),progressText=$('progressText'),progressFill=$('progressFill'),questionNumber=$('questionNumber'),jpText=$('jpText'),enText=$('enText'),choices=$('choices'),feedback=$('feedback'),nextBtn=$('nextBtn'),prevBtn=$('prevBtn'),scoreText=$('scoreText'),resultDetail=$('resultDetail');
  let quizItems=[],currentIndex=0,answerStates=[],lastConfig={start:getMinId(),end:getMaxId(),mode:'ordered'};
  if(window.QUIZ_TITLE)appTitle.textContent=window.QUIZ_TITLE;

  function getMinId(){return data.length?Math.min(...data.map(q=>q.id)):501}
  function getMaxId(){return data.length?Math.max(...data.map(q=>q.id)):600}
  function getMode(){const checked=document.querySelector('input[name="mode"]:checked');return checked?checked.value:'ordered'}
  function updateModeStyle(){document.querySelectorAll('.mode-option').forEach(label=>label.classList.remove('selected'));const checked=document.querySelector('input[name="mode"]:checked');if(checked)checked.closest('.mode-option').classList.add('selected')}
  function toNumber(value, fallback){const normalized=String(value).replace(/[０-９]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0xFEE0)).replace(/[^0-9]/g,'');const n=Number(normalized);return Number.isFinite(n)&&normalized!==''?n:fallback}
  function clampRange(writeBack=true){let s=toNumber(startNo.value,getMinId()),e=toNumber(endNo.value,getMaxId());const minId=getMinId(),maxId=getMaxId();s=Math.max(minId,Math.min(maxId,Math.floor(s)));e=Math.max(minId,Math.min(maxId,Math.floor(e)));if(s>e)[s,e]=[e,s];if(writeBack){startNo.value=s;endNo.value=e}const count=data.filter(q=>q.id>=s&&q.id<=e).length;rangeInfo.textContent=`${s}〜${e}の${count}問を出題します。`;return{start:s,end:e,count}}
  function shuffle(array){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function showScreen(screen){[menuScreen,quizScreen,resultScreen].forEach(el=>el.classList.add('hidden'));screen.classList.remove('hidden')}
  function startQuiz(config=null){const range=config||clampRange(true);const mode=config?config.mode:getMode();let items=data.filter(q=>q.id>=range.start&&q.id<=range.end).sort((a,b)=>a.id-b.id);if(mode==='random')items=shuffle(items);if(!items.length){rangeInfo.textContent='指定範囲に問題がありません。';return}lastConfig={start:range.start,end:range.end,mode};quizItems=items;currentIndex=0;answerStates=quizItems.map(()=>({status:'unanswered',selected:null}));showScreen(quizScreen);renderQuestion()}
  function renderQuestion(){const q=quizItems[currentIndex];const total=quizItems.length;const state=answerStates[currentIndex];progressText.textContent=`${currentIndex+1} / ${total}`;progressFill.style.width=`${((currentIndex+1)/total)*100}%`;questionNumber.textContent=`No. ${q.id}`;jpText.innerHTML=q.jp;enText.innerHTML=q.en;feedback.className='feedback hidden';feedback.textContent='';prevBtn.disabled=currentIndex===0;nextBtn.textContent=currentIndex+1===quizItems.length?(state.status==='unanswered'?'結果を見る（未回答のまま終了）':'結果を見る'):(state.status==='unanswered'?'次へ（スキップ）':'次へ');nextBtn.classList.toggle('answered',state.status!=='unanswered');choices.innerHTML='';q.choices.forEach((choice,index)=>{const btn=document.createElement('button');btn.className='choice-btn';btn.type='button';btn.dataset.index=String(index);btn.innerHTML=`<span class="choice-mark">${['①','②','③','④'][index]}</span> ${escapeHTML(choice)}`;btn.addEventListener('click',()=>answerQuestion(index));choices.appendChild(btn)});if(state.status!=='unanswered'){showStoredState(state)}}
  function showStoredState(state){const q=quizItems[currentIndex];const buttons=choices.querySelectorAll('.choice-btn');buttons.forEach((btn,idx)=>{btn.disabled=true;if(idx===q.answer)btn.classList.add('correct');if(state.status==='answered'&&idx===state.selected&&idx!==q.answer)btn.classList.add('wrong')});if(state.status==='skipped'){feedback.className='feedback ng';feedback.textContent=`スキップしました。正解は ${['①','②','③','④'][q.answer]} ${q.choices[q.answer]} です。`}else if(state.selected===q.answer){feedback.className='feedback ok';feedback.textContent='正解です。'}else{feedback.className='feedback ng';feedback.textContent=`不正解です。正解は ${['①','②','③','④'][q.answer]} ${q.choices[q.answer]} です。`}}
  function answerQuestion(selected){const state=answerStates[currentIndex];if(state.status!=='unanswered')return;state.status='answered';state.selected=selected;renderQuestion()}
  function nextQuestion(){const state=answerStates[currentIndex];if(state.status==='unanswered'){state.status='skipped';state.selected=null;renderQuestion();return}moveForward()}
  function moveForward(){if(currentIndex+1>=quizItems.length){showResult()}else{currentIndex+=1;renderQuestion()}}
  function prevQuestion(){if(currentIndex>0){currentIndex-=1;renderQuestion()}}
  function showResult(){showScreen(resultScreen);const score=answerStates.reduce((sum,state,idx)=>sum+(state.status==='answered'&&state.selected===quizItems[idx].answer?1:0),0);scoreText.textContent=`${score} / ${quizItems.length}`;const percent=Math.round((score/quizItems.length)*100);resultDetail.textContent=`正答率 ${percent}%（出題範囲：${lastConfig.start}〜${lastConfig.end} / ${lastConfig.mode==='random'?'ランダム':'順番通り'}）`}
  function escapeHTML(str){return String(str).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

  document.querySelectorAll('input[name="mode"]').forEach(radio=>radio.addEventListener('change',updateModeStyle));
  [startNo,endNo].forEach(input=>{input.addEventListener('input',()=>clampRange(false));input.addEventListener('blur',()=>clampRange(true));input.addEventListener('keydown',e=>{if(e.key==='Enter')clampRange(true)})});
  startBtn.addEventListener('click',()=>startQuiz());
  nextBtn.addEventListener('click',nextQuestion);
  prevBtn.addEventListener('click',prevQuestion);
  backMenuBtn.addEventListener('click',()=>showScreen(menuScreen));
  resultMenuBtn.addEventListener('click',()=>showScreen(menuScreen));
  retryBtn.addEventListener('click',()=>startQuiz(lastConfig));
  clampRange(true);
  updateModeStyle();
})();
