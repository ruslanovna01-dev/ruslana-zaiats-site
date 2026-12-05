(()=>{'use strict';
const questions=[
{title:'На навчальній кухні команда готує страву для гостей. Яку роль ти обереш?',answers:[
['Розробити послідовність технологічних операцій',['tech','quality']],
['Продумати смак, подачу й поєднання продуктів',['culinary']],
['Розподілити завдання між учасниками команди',['team','organize']],
['Перевірити замовлення та оформити його в цифровій системі',['digital','team']]]},
{title:'Потрібно приготувати страву для гостя з харчовою алергією. З чого почнеш?',answers:[
['Уточню склад продуктів і перевірю безпечну заміну',['quality','team']],
['Підберу технологію приготування альтернативної страви',['tech','culinary']],
['Організую окреме робоче місце та інвентар',['organize','quality']],
['Поясню гостю склад і запропоную варіанти',['team','culinary']]]},
{title:'Заклад хоче додати до меню новий десерт. Що тобі цікавіше зробити?',answers:[
['Створити й випробувати власну рецептуру',['culinary','tech']],
['Розрахувати вихід, витрати та собівартість',['tech','organize']],
['Підготувати привабливу фотоісторію для меню онлайн',['digital','culinary']],
['Зібрати думки гостей і команди після дегустації',['team','quality']]]},
{title:'У виробничому процесі з’явилася нова цифрова система. Який крок обереш?',answers:[
['Навчуся працювати з даними й автоматизованими розрахунками',['digital','tech']],
['Перевірю, як система допоможе контролювати якість',['quality','digital']],
['Допоможу команді освоїти новий порядок роботи',['team','organize']],
['Зіставлю цифрові показники з реальним процесом на кухні',['tech','quality']]]},
{title:'Під час активного обслуговування замовлень команді потрібна допомога. Що зробиш?',answers:[
['Скоординую порядок виконання замовлень',['organize','team']],
['Зосереджуся на точності технологічних процесів',['tech','quality']],
['Допоможу на потрібній ділянці та підтримуватиму колег',['team','culinary']],
['Перевірю інформацію в системі, щоб уникнути плутанини',['digital','quality']]]},
{title:'Гість залишив відгук про страву. Як використаєш цю інформацію?',answers:[
['Проаналізую відгук і запропоную вдосконалити рецептуру',['culinary','quality']],
['З’ясую, на якому етапі технології виникла проблема',['tech','quality']],
['Уточню деталі й коректно відповім гостю',['team']],
['Занесу спостереження до цифрової системи для аналізу',['digital','organize']]]},
{title:'Заклад прагне відповідально використовувати продукти. Що тобі до вподоби?',answers:[
['Спланувати обсяги закупівель і виробництва',['organize','quality']],
['Розробити страви з доступних сезонних продуктів',['culinary','tech']],
['Відстежувати залишки й витрати в цифровому обліку',['digital','organize']],
['Пояснювати команді правила ощадливої роботи',['team','quality']]]},
{title:'Уяви свій наступний крок у професійному розвитку за G13. Що обираєш?',answers:[
['Поглиблювати знання з харчових технологій',['tech','quality']],
['Створювати нові страви та розвивати кулінарну майстерність',['culinary','tech']],
['Вивчати організацію виробництва й командну роботу',['organize','team']],
['Поєднувати цифрові інструменти, комунікацію та професійні проєкти',['digital','team']]]}
];
const skills={tech:'Харчові технології',culinary:'Кулінарна майстерність',quality:'Якість і безпечність',organize:'Організація виробництва',digital:'Цифрові інструменти',team:'Комунікація та командна робота'};
const $=id=>document.getElementById(id);
const state={name:'',index:0,answers:Array(questions.length).fill(null),time:25,timer:null,sound:true,flags:new Set()};
const audio=()=>{try{return new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}};
let audioCtx=null;
function tone(freq=600,duration=.08,type='sine',gain=.045){if(!state.sound)return;audioCtx=audioCtx||audio();if(!audioCtx)return;if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}
function fanfare(){[523,659,784,1047].forEach((n,i)=>setTimeout(()=>tone(n,.22,'triangle',.07),i*120))}
function setScreen(id){['welcome','quiz','result'].forEach(x=>$(x).hidden=x!==id);window.scrollTo({top:0,behavior:'smooth'})}
function renderFlags(){const box=$('flags');box.innerHTML='';Object.entries(skills).forEach(([key,label],i)=>{const f=document.createElement('div');f.className='flag '+(state.flags.has(key)?'raised':'');f.innerHTML='<span class="pennant">'+(state.flags.has(key)?'⚑':'◇')+'</span><span>'+label+'</span>';f.style.setProperty('--order',i);box.appendChild(f)})}
function drawQuestion(){const q=questions[state.index];$('step').textContent='Етап '+(state.index+1)+' із '+questions.length;$('question').textContent=q.title;$('progress').style.width=(state.index/questions.length*100)+'%';$('timerValue').textContent=state.time;$('timer').style.setProperty('--remaining',state.time/25*100+'%');$('options').innerHTML='';q.answers.forEach((a,i)=>{const b=document.createElement('button');b.className='answer'+(state.answers[state.index]?.index===i?' selected':'');b.type='button';b.textContent=a[0];b.onclick=()=>choose(i);$('options').appendChild(b)});$('next').textContent=state.index===questions.length-1?'Завершити подорож':'Наступний етап';$('next').disabled=state.answers[state.index]===null&&state.time>0;renderFlags()}
function choose(i){if(state.answers[state.index]!==null||state.time<=0)return;state.answers[state.index]={index:i,skills:questions[state.index].answers[i][1]};state.answers[state.index].skills.forEach(k=>state.flags.add(k));tone(740,.11,'triangle');$('next').disabled=false;drawQuestion();document.body.classList.add('pulse');setTimeout(()=>document.body.classList.remove('pulse'),450)}
function startTimer(){clearInterval(state.timer);state.time=25;drawQuestion();state.timer=setInterval(()=>{state.time--;if(state.time<=5&&state.time>0)tone(330,.045,'sine',.02);if(state.time<=0){clearInterval(state.timer);$('next').disabled=false;$('next').textContent=state.index===questions.length-1?'Час вийшов — побачити результат':'Час вийшов — далі';tone(220,.18,'sawtooth',.025)}$('timerValue').textContent=state.time;$('timer').style.setProperty('--remaining',state.time/25*100+'%')},1000)}
function next(){if(state.answers[state.index]===null&&state.time>0)return;tone(500,.07);if(state.index<questions.length-1){state.index++;startTimer()}else finish()}
function finish(){clearInterval(state.timer);const answered=state.answers.filter(Boolean).length;const breadth=state.flags.size;const score=Math.round((answered/questions.length)*65+(breadth/Object.keys(skills).length)*35);const passed=answered>=6&&score>=60;$('resultName').textContent=state.name;$('score').textContent=score;$('answersCount').textContent=answered+' із '+questions.length;$('resultStatus').textContent=passed?'Наступний етап відкрито!':'Маршрут зібрано — спробуй ще раз, щоб відкрити наступний етап.';$('resultText').textContent=passed?'Твій корабель вирушає до наступного етапу квесту. Навчання за спеціальністю G13 «Харчові технології» допоможе розвивати обрані компетентності.':'Ти вже визначився з напрямами, які тобі цікаві. Пройди подорож ще раз і обери більше прапорців компетентностей.';$('resultFlags').innerHTML='';state.flags.forEach(k=>{const li=document.createElement('li');li.textContent=skills[k];$('resultFlags').appendChild(li)});$('progress').style.width='100%';setScreen('result');if(passed){document.body.classList.add('celebrate');fanfare();setTimeout(()=>document.body.classList.remove('celebrate'),4500)}else tone(392,.18,'triangle')}
$('sound').onclick=()=>{state.sound=!state.sound;$('sound').textContent=state.sound?'🔊 Звуки увімкнено':'🔈 Звуки вимкнено';if(state.sound)tone(660,.1)};
$('start').onclick=()=>{const n=$('participant').value.trim();if(!n){$('nameError').textContent='Впиши ім’я, щоб воно відобразилося у твоєму результаті.';$('participant').focus();return}$('nameError').textContent='';state.name=n;state.index=0;state.answers=Array(questions.length).fill(null);state.flags.clear();setScreen('quiz');tone(520,.1);startTimer()};
$('next').onclick=next;
$('again').onclick=()=>{clearInterval(state.timer);state.index=0;state.answers=Array(questions.length).fill(null);state.flags.clear();setScreen('welcome');renderFlags()};
$('print').onclick=()=>window.print();
$('participant').addEventListener('keydown',e=>{if(e.key==='Enter')$('start').click()});
$('lead').textContent='Обери прапорці компетентностей, які хочеш здобути у фаховій передвищій освіті за спеціальністю G13 «Харчові технології». Твій вибір допоможе скласти власний маршрут професійного розвитку.';
$('fullProgram').textContent='Цей квест є частиною освітнього простору «Освітній простір професійного зростання фахової передвищої освіти: від ідеї до практики».';
renderFlags();drawQuestion();
})();