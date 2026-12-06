(()=>{'use strict';
const MODE=document.body.dataset.quiz,CONFIG=window.CMK_DATA[MODE],API=(window.CMK_API_URL||'').replace(/\/$/,'');
const Q=CONFIG.questions,state={step:0,answers:[],submitted:false,summary:null,summaryLoading:false,summaryError:'',saving:false,name:'',avatar:'',surname:'',group:'',startedAt:0,teacherSaveStatus:'',shipSlots:Array(6).fill(null),pendingFlag:'',draggedFlag:'',sound:true};
const $=id=>document.getElementById(id),answersEl=$('answers');
const ROUTE_SKILLS={technology:'Технології харчових продуктів',quality:'Якість і харчова безпечність',production:'Організація виробництва',digital:'Цифрові технології та облік',innovation:'Розроблення рецептур і дослідження',teamwork:'Комунікація та командна робота'};
const ROUTE_AVATARS=[['strawberry','🍓'],['lemon','🍋'],['cupcake','🧁'],['pretzel','🥨'],['anchor','⚓'],['wave','🌊'],['star','⭐'],['dolphin','🐬']];
let routeLeaderboardPoll=null;
let audioContext=null;
function tone(freq=620,duration=.11,type='sine',gain=.035){if(MODE!=='route'||!state.sound)return;try{audioContext=audioContext||(window.AudioContext?new AudioContext():null);if(!audioContext)return;if(audioContext.state==='suspended')audioContext.resume();const oscillator=audioContext.createOscillator(),volume=audioContext.createGain();oscillator.type=type;oscillator.frequency.value=freq;volume.gain.setValueAtTime(gain,audioContext.currentTime);volume.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);oscillator.connect(volume);volume.connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+duration)}catch{}}
function fanfare(){[523,659,784,1047].forEach((frequency,index)=>setTimeout(()=>tone(frequency,.2,'triangle',.06),index*115))}
function renderAvatarChoices(){const box=$('avatarChoices');if(!box)return;box.replaceChildren();ROUTE_AVATARS.forEach(([id,emoji])=>{const button=document.createElement('button');button.type='button';button.className='avatar-choice'+(state.avatar===id?' selected':'');button.textContent=emoji;button.setAttribute('aria-label','Обрати аватарку '+emoji);button.setAttribute('aria-pressed',state.avatar===id?'true':'false');button.onclick=()=>{state.avatar=id;renderAvatarChoices();tone(760,.09,'triangle')};box.appendChild(button)})}
function selectedShipFlags(){return state.shipSlots.filter(Boolean)}
function renderShipStage(){const slots=$('sailSlots'),bank=$('flagBank');if(!slots||!bank)return;slots.replaceChildren();bank.replaceChildren();state.shipSlots.forEach((skill,index)=>{const slot=document.createElement('button');slot.type='button';slot.className='sail-slot'+(skill?' filled':'')+(state.pendingFlag?' ready':'');slot.setAttribute('aria-label',skill?'Вітрило '+(index+1)+': '+ROUTE_SKILLS[skill]+'. Натисни, щоб прибрати.':'Вільне місце на вітрилі '+(index+1));slot.textContent=skill?ROUTE_SKILLS[skill]:'＋';slot.onclick=()=>{if(state.pendingFlag){placeShipFlag(state.pendingFlag,index);return}if(skill){state.shipSlots[index]=null;renderQ();tone(430,.08,'sine')}else{$('shipHint').textContent='Спочатку обери прапорець компетентності.';tone(280,.1,'sine')}};slot.ondragover=event=>{event.preventDefault();slot.classList.add('drag-over')};slot.ondragleave=()=>slot.classList.remove('drag-over');slot.ondrop=event=>{event.preventDefault();slot.classList.remove('drag-over');const key=event.dataTransfer?.getData('text/plain')||state.draggedFlag;if(key)placeShipFlag(key,index)};slots.appendChild(slot)});Object.entries(ROUTE_SKILLS).forEach(([key,label])=>{const button=document.createElement('button');button.type='button';const inSlot=state.shipSlots.includes(key);button.className='competency-flag'+(inSlot?' attached':'')+(state.pendingFlag===key?' selected':'');button.textContent=label;button.draggable=!inSlot;button.setAttribute('aria-pressed',inSlot||state.pendingFlag===key?'true':'false');button.onclick=()=>{state.pendingFlag=state.pendingFlag===key?'':key;$('shipHint').textContent=state.pendingFlag?'Тепер натисни на вільне місце на вітрилі.':'';renderQ();tone(state.pendingFlag?700:420,.08,'triangle')};button.ondragstart=event=>{state.draggedFlag=key;event.dataTransfer?.setData('text/plain',key);if(event.dataTransfer)event.dataTransfer.effectAllowed='move'};button.ondragend=()=>{state.draggedFlag=''};bank.appendChild(button)});const count=selectedShipFlags().length;$('shipCount').textContent='Піднято прапорців: '+count+' із 6';$('shipCount').classList.toggle('complete',count===6);if($('shipHint').textContent.startsWith('Обрано:'))$('shipHint').textContent='Обрано: '+selectedShipFlags().map(key=>ROUTE_SKILLS[key]).join(' · ');const clear=$('clearFlags');if(clear)clear.disabled=count===0||state.saving;const next=$('next');if(next&&MODE==='route'&&state.step===Q.length-1){next.disabled=state.saving||count===0;next.textContent=state.saving?'Зберігаємо…':'Завершити маршрут ✨'}}
function placeShipFlag(key,index){if(!Object.prototype.hasOwnProperty.call(ROUTE_SKILLS,key))return;const existing=state.shipSlots.indexOf(key);if(existing!==-1)state.shipSlots[existing]=null;if(state.shipSlots[index])state.shipSlots[index]=null;state.shipSlots[index]=key;state.pendingFlag='';$('shipHint').textContent='Обрано: '+selectedShipFlags().map(skill=>ROUTE_SKILLS[skill]).join(' · ');const count=selectedShipFlags().length;state.answers[Q.length-1]=count?Math.min(3,Math.floor((count-1)/2)):null;renderQ();tone(820,.1,'triangle')}
const clearFlags=$('clearFlags');if(clearFlags)clearFlags.onclick=()=>{state.shipSlots.fill(null);state.pendingFlag='';$('shipHint').textContent='';state.answers[Q.length-1]=null;renderQ();tone(400,.12,'sine')};
if(MODE==='route')renderAvatarChoices();
const questionResults=document.createElement('section');
questionResults.id='questionResults';
questionResults.className='question-results';
questionResults.setAttribute('aria-live','polite');
answersEl.insertAdjacentElement('afterend',questionResults);
$('title').textContent=CONFIG.title;
$('subtitle').textContent=CONFIG.subtitle;
$('lead').textContent=CONFIG.lead;
$('heroTitle').textContent=CONFIG.title;
$('start').textContent=CONFIG.button;
$('hero').style.setProperty('--hero',CONFIG.color);
$('resultsTitle').textContent=MODE==='route'?'Твій маршрут готовий!':MODE==='live'?'Дякуємо за голосування!':'Дякуємо за участь!';
if(MODE==='final'){
 $('conferenceThankYou').classList.remove('hidden');
 const photo=$('conferencePhoto'),placeholder=$('conferencePhotoPlaceholder');
 photo.addEventListener('load',()=>{photo.hidden=false;placeholder.hidden=true});
 photo.addEventListener('error',()=>{photo.hidden=true});
 photo.src=photo.dataset.src;
}
$('start').onclick=()=>{if(MODE==='route'){const name=$('participantName').value.trim(),surname=$('participantSurname').value.trim(),group=$('participantGroup').value.trim();if(!/^[\p{L}\p{M}][\p{L}\p{M} ’'ʼ-]{0,29}$/u.test(name)){$('profileError').textContent='Вкажи ім’я літерами.';$('participantName').focus();return}if(!/^[\p{L}\p{M}][\p{L}\p{M} ’'ʼ-]{0,59}$/u.test(surname)){$('profileError').textContent='Вкажи прізвище, щоб викладач міг знайти твій результат.';$('participantSurname').focus();return}if(!state.avatar){$('profileError').textContent='Обери аватарку, щоб відрізняти свій результат від інших.';return}state.name=name;state.surname=surname;state.group=group||'Не зазначено';state.startedAt=Date.now();state.shipSlots.fill(null);state.pendingFlag='';state.answers=[];$('profileError').textContent='';tone(540,.11,'triangle')} $('intro').classList.add('hidden');$('quiz').classList.remove('hidden');renderQ();loadGlobal(true);window.scrollTo({top:0,behavior:'smooth'})};
const soundToggle=$('soundToggle');if(soundToggle)soundToggle.onclick=()=>{state.sound=!state.sound;soundToggle.textContent=state.sound?'🔊 Звук увімкнено':'🔈 Звук вимкнено';soundToggle.setAttribute('aria-pressed',state.sound?'true':'false');if(state.sound)tone(700,.1,'triangle')};
$('previous').onclick=()=>{if(state.saving)return;if(state.step>0){state.step--;renderQ();loadGlobal(true)}else{$('quiz').classList.add('hidden');$('intro').classList.remove('hidden')}};
$('next').onclick=async()=>{if(state.saving)return;if(state.answers[state.step]==null){$('warn').textContent=MODE==='route'&&state.step===Q.length-1?'Підніми хоча б один прапорець на вітрилі.':'Оберіть відповідь, щоб продовжити.';return}if(state.step<Q.length-1){tone(560,.08);state.step++;renderQ();loadGlobal(true)}else if(MODE==='route')await finishRoute();else finish()};
function renderQ(){
 const q=Q[state.step];
 const shipStage=MODE==='route'&&state.step===Q.length-1;
 const qTop=$('qTop');if(qTop)qTop.classList.toggle('hidden',shipStage);
 answersEl.classList.toggle('hidden',shipStage);
 const ship=$('shipStage');if(ship)ship.classList.toggle('hidden',!shipStage);
 $('number').textContent=(shipStage?'Фінальний етап ':'Запитання ')+(state.step+1)+' з '+Q.length;
 $('progress').style.width=((state.step+1)/Q.length*100)+'%';
 $('qtext').textContent=q[0];
 const art=$('qemoji');
 art.replaceChildren();
 art.classList.toggle('q-art-image',Boolean(q[3]));
 if(q[3]){
  const image=document.createElement('img');
  image.src=q[3];
  image.alt='';
  image.decoding='async';
  art.appendChild(image);
 }else{
  art.textContent=q[2]||'';
 }
 $('warn').textContent=state.summaryError?state.summaryError:'';
 answersEl.innerHTML='';
 if(shipStage){renderShipStage()}else q[1].forEach((v,i)=>{
  const b=document.createElement('button');
  b.type='button';
  b.className='option'+(state.answers[state.step]===i?' selected':'');
  b.textContent=v;
  b.setAttribute('aria-pressed',state.answers[state.step]===i?'true':'false');
  b.disabled=state.saving;
  b.onclick=()=>selectAnswer(i);
  answersEl.appendChild(b);
 });
 $('previous').disabled=state.saving;
 if(!shipStage){$('next').disabled=state.saving;$('next').textContent=state.saving?'Зберігаємо…':state.step===Q.length-1?'Завершити й побачити результат ✨':'Наступне →'}
 renderQuestionResults();
}
function getToken(){
 const k='cmk_token_'+MODE;
 let t=localStorage.getItem(k);
 if(!t){t='CMK'+Math.random().toString(36).slice(2)+Date.now().toString(36)+'X'+Math.random().toString(36).slice(2);localStorage.setItem(k,t)}
 return t;
}
function ownReport(){
 if(MODE==='route'){const x=state.answers[8],count=selectedShipFlags().length,score=count*10;return (x===1?CONFIG.outcomes[0]:CONFIG.outcomes[1])+' Обрано '+count+' із 6 компетентностей G13 — '+score+' балів за зацікавленість. Це не оцінка здібностей, а твій особистий освітній напрям.'}
 return MODE==='live'?'Дякуємо за участь у голосуванні до конференції! Ваші запитання й очікування важливі для змістовного обговорення.':'Дякуємо за відгук після конференції! Відповіді допоможуть визначити, що було корисним і які питання розглянути наступного разу.';
}
function appendBars(container,index,stats){
 const q=Q[index],counts=Array.isArray(stats&&stats.options)?stats.options:q[1].map(()=>0);
 const total=Number(stats&&stats.total)||counts.reduce((sum,count)=>sum+(Number(count)||0),0);
 const max=Math.max(0,...counts);
 q[1].forEach((answer,i)=>{
  const count=Number(counts[i])||0,percent=total?Math.round(count/total*100):0;
  const row=document.createElement('div');
  row.className='barline'+(count>0&&count===max?' leader':'');
  const label=document.createElement('div');
  label.className='bar-label';
  const arrow=document.createElement('span');
  arrow.className='answer-arrow';
  arrow.setAttribute('aria-hidden','true');
  arrow.textContent=count>0&&count===max?'↗':'→';
  const text=document.createElement('span');
  text.textContent=answer;
  label.append(arrow,text);
  const track=document.createElement('em');
  track.setAttribute('aria-label',percent+'%');
  const fill=document.createElement('i');
  fill.style.width=percent+'%';
  track.appendChild(fill);
  const value=document.createElement('b');
  value.textContent=count+' · '+percent+'%';
  row.append(label,track,value);
  container.appendChild(row);
 });
}
function renderQuestionResults(){
 questionResults.innerHTML='';
 const card=document.createElement('div');
 card.className='chart-card';
 const header=document.createElement('div');
 header.className='question-results-heading';
 const title=document.createElement('h3');
 title.className='chart-title';
 title.textContent='Спільні відповіді';
 const stats=state.summary&&state.summary.questions?state.summary.questions[state.step]:null;
 const count=document.createElement('span');
 count.className='chart-count';
 count.textContent=stats?stats.total+' відповідей':state.summaryLoading?'Оновлюємо…':'Поки що немає відповідей';
 header.append(title,count);
 card.appendChild(header);
 if(stats){appendBars(card,state.step,stats)}
 else{
  const note=document.createElement('p');
  note.className='chart-empty';
  note.textContent=state.summaryError?'Спільна статистика тимчасово недоступна. Спробуйте оновити сторінку.':MODE==='route'&&state.step===Q.length-1?'Після завершення твій вибір компетентностей увійде до спільної діаграми.':'Оберіть варіант — відповідь одразу врахується в анонімній діаграмі.';
  card.appendChild(note);
 }
 questionResults.appendChild(card);
}
function renderLeaderboard(rows,completedCount){const list=$('leaderboardList'),note=$('leaderboardNote');if(!list||!note)return;list.replaceChildren();if(!Array.isArray(rows)||!rows.length){list.hidden=true;note.textContent='Ще немає завершених маршрутів. Тут з’являться результати учасників після проходження.';return}list.hidden=false;const count=Number(completedCount)||rows.length;note.textContent='Завершені маршрути · '+count+' учасник'+(count===1?'':'ів');rows.forEach((row,index)=>{const item=document.createElement('li');item.className='leaderboard-row';const rank=document.createElement('span');rank.className='leaderboard-rank';rank.textContent=String(index+1);const avatar=document.createElement('span');avatar.className='leaderboard-avatar';avatar.textContent=ROUTE_AVATARS.find(entry=>entry[0]===row.avatarId)?.[1]||'⭐';const name=document.createElement('b');name.textContent=row.name||'Учасник';const score=document.createElement('strong');score.textContent=(Number(row.score)||0)+' балів';item.append(rank,avatar,name,score);list.appendChild(item)})}
function setGlobalStatus(message,isError){
 ['modeNotice','publicModeNotice'].forEach(id=>{const el=$(id);if(!el)return;el.textContent=message;el.classList.toggle('note-ok',!isError)});
}
function renderCharts(summary){
 const containers=['chartWrap','publicChartWrap'].map(id=>$(id)).filter(Boolean);
 containers.forEach(container=>container.replaceChildren());
 if(!summary||!Array.isArray(summary.questions)){
  const note=document.createElement('p');
  note.className='chart-empty';
  note.textContent='Спільні результати поки не завантажені.';
  containers.forEach(container=>container.appendChild(note.cloneNode(true)));
  return;
 }
 Q.forEach((q,index)=>{
  const stats=summary.questions[index]||{total:0,options:q[1].map(()=>0)};
  containers.forEach(container=>{
   const block=document.createElement('section');
   block.className='chart-card';
   const title=document.createElement('h3');
   title.className='chart-title';
   title.textContent=q[0];
   const count=document.createElement('p');
   count.className='chart-count';
   count.textContent=stats.total+' відповідей на це запитання';
   block.append(title,count);
   appendBars(block,index,stats);
   container.appendChild(block);
  });
 });
}
async function loadGlobal(showError){
 if(!API){
  state.summaryError='Спільний сервер результатів не підключений.';
  if(showError)setGlobalStatus(state.summaryError,true);
  renderQuestionResults();
  return;
 }
 state.summaryLoading=true;
 renderQuestionResults();
 try{
  const response=await fetch(API+'/api/poll-summary?poll='+encodeURIComponent(MODE),{cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||data.ok!==true)throw new Error(data.error||'Не вдалося завантажити спільні результати.');
  state.summary=data;
  state.summaryError='';
  ['liveCount','publicLiveCount'].forEach(id=>{const count=$(id);if(count)count.textContent=String(data.participants||0)});
  if(MODE==='route')renderLeaderboard(data.leaderboard||[],data.leaderboardCount);
  renderCharts(data);
  setGlobalStatus('Показані спільні анонімні відповіді. Діаграми оновлюються після кожного вибору.',false);
 }catch(error){
  state.summaryError=error.message||'Спільна статистика тимчасово недоступна.';
  if(showError)setGlobalStatus(state.summaryError,true);
  if(!state.summary)renderCharts(null);
 }finally{
  state.summaryLoading=false;
  renderQuestionResults();
 }
}
async function saveAnswer(index,completion={}){if(!API)throw new Error('Спільний сервер результатів не підключений.');const response=await fetch(API+'/api/poll-responses',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({poll:MODE,questionIndex:state.step,optionIndex:index,token:getToken(),...completion})});const data=await response.json().catch(()=>({}));if(!response.ok||data.ok!==true)throw new Error(data.error||'Не вдалося зберегти відповідь.');await loadGlobal(false)}
async function selectAnswer(index){if(state.saving)return;state.answers[state.step]=index;state.summaryError='';state.saving=true;renderQ();tone(760,.09,'triangle');try{await saveAnswer(index)}catch(error){state.summaryError=error.message||'Не вдалося зберегти відповідь. Перевірте з’єднання й спробуйте ще раз.';setGlobalStatus(state.summaryError,true)}finally{state.saving=false;renderQ()}}
async function submitTeacherResult(payload){const endpoint=window.CMK_TEACHER_LOG_ENDPOINT;if(!endpoint)throw new Error('Журнал викладача не налаштований.');await fetch(endpoint,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)})}
async function finishRoute(){if(state.saving)return;const flags=selectedShipFlags();if(!flags.length)return;state.saving=true;renderQ();setGlobalStatus('Зберігаємо твій результат і підсумок групи…',false);try{await saveAnswer(state.answers[state.step],{completed:true,participantName:state.name,avatarId:state.avatar,score:flags.length*10,shipFlags:flags})}catch(error){state.saving=false;state.summaryError=error.message||'Не вдалося зберегти підсумок. Спробуй ще раз.';setGlobalStatus(state.summaryError,true);renderQ();return}try{await submitTeacherResult({timestamp:new Date().toISOString(),surname:state.surname,firstName:state.name,group:state.group||'Не зазначено',gameId:'education-route',gameTitle:CONFIG.title,raw12:flags.length,rawScore:flags.length*10,totalQuestions:Q.length,percent:Math.round(flags.length*100/6),ects:'Профорієнтаційний маршрут',correctCount:state.answers.filter(value=>value!=null).length,timeSeconds:Math.round((Date.now()-state.startedAt)/1000),answers:state.answers,details:{score:flags.length*10,competencies:flags.map(key=>ROUTE_SKILLS[key])},mistakes:[]});state.teacherSaveStatus='saved'}catch(error){state.teacherSaveStatus='failed'}state.saving=false;await finish()}
function confetti(){
 for(let i=0;i<80;i++){
  const p=document.createElement('i');
  p.className='confetti';
  p.style.left=Math.random()*100+'vw';
  p.style.background=['#ffc55e','#28a7da','#e75f8e','#7dbd82'][i%4];
  p.style.setProperty('--dx',(Math.random()*500-250)+'px');
  p.style.setProperty('--dur',(Math.random()*3+2)+'s');
  document.body.appendChild(p);
  setTimeout(()=>p.remove(),5400);
 }
}
async function finish(){
 if(state.submitted)return;
 state.submitted=true;
 $('quiz').classList.add('hidden');
 $('results').classList.remove('hidden');
 $('own').textContent=ownReport();
 if(MODE==='route'){const award=$('participantAward');if(award){award.hidden=false;$('resultAvatar').textContent=ROUTE_AVATARS.find(item=>item[0]===state.avatar)?.[1]||'⭐';$('resultParticipant').textContent=state.name;$('resultScore').textContent=String(selectedShipFlags().length*10)}tone(900,.12,'triangle');setTimeout(fanfare,140)}
 setGlobalStatus(MODE==='route'?'Завантажуємо підсумок групи…':'Завантажуємо спільні анонімні результати…',false);
 renderCharts(state.summary);
 confetti();
 await loadGlobal(true);
 if(MODE==='route'&&!routeLeaderboardPoll)routeLeaderboardPoll=setInterval(()=>loadGlobal(false),10000);
}
$('again').onclick=()=>{
 state.answers=[];
 state.shipSlots.fill(null);state.pendingFlag='';state.step=0;
 state.submitted=false;
 state.summaryError='';
 $('results').classList.add('hidden');
 $('intro').classList.remove('hidden');
 window.scrollTo({top:0,behavior:'smooth'});
};
$('refresh').onclick=()=>loadGlobal(true);
const publicRefresh=$('publicRefresh');if(publicRefresh)publicRefresh.onclick=()=>loadGlobal(true);
if(MODE==='live'||MODE==='final')loadGlobal(false);
})();