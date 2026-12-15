const $=s=>document.querySelector(s),today=()=>new Date().toLocaleDateString('sv-SE'),KEY='little-day-v3';
const empty={days:{},collections:{watch:[],music:[],wish:[],idea:[],shopping:[],characters:[]},study:[],birthdays:[],journal:{},memories:{},photos:[],room:{theme:'pink',decor:[]}};
let db;try{db={...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')};db.days||={};db.collections={...empty.collections,...db.collections};db.room={...empty.room,...db.room};}catch{db={...empty};}
let selectedDate=today(),month=new Date(new Date().getFullYear(),new Date().getMonth(),1),timerDuration=1500,timerLeft=1500,timerId=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){toast('Память браузера заполнена. Удали часть фото или скачай резервную копию.');}}
function day(d){return db.days[d]||(db.days[d]={tasks:[],habits:{},water:0,mood:'',note:'',calendarNote:''});}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.id);toast.id=setTimeout(()=>t.classList.remove('show'),2200);}
function dateText(s){return new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});}
function init(){const d=new Date();$('#headerDate').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});$('#greeting').innerHTML=(d.getHours()<5?'Поздний привет':d.getHours()<12?'Доброе утро':d.getHours()<18?'Хорошего дня':'Добрый вечер')+'<span>.</span>';const q=['Маленькие шаги тоже ведут вперёд.','Можно менять планы и начинать заново.','Пусть сегодня найдётся место для приятной мелочи.','Твой темп — нормальный темп.','Обычные дни тоже становятся воспоминаниями.','Отдых — тоже важная часть дня.'];$('#quoteText').textContent=q[Math.floor(Date.now()/86400000)%q.length];}
$('#newQuote').onclick=()=>{const q=['Маленькие шаги тоже ведут вперёд.','Можно менять планы и начинать заново.','Пусть сегодня найдётся место для приятной мелочи.','Твой темп — нормальный темп.','Обычные дни тоже становятся воспоминаниями.','Отдых — тоже важная часть дня.'];$('#quoteText').textContent=q[Math.floor(Math.random()*q.length)];};
function tasks(){const d=day(today()),ul=$('#taskList');ul.innerHTML='';d.tasks.forEach((t,i)=>{const li=document.createElement('li');li.className='task-item'+(t.done?' done':'');const b=document.createElement('button');b.className='round-check';b.textContent=t.done?'✓':'';b.onclick=()=>{t.done=!t.done;save();tasks();};const sp=document.createElement('span');sp.className='item-text';sp.textContent=t.text;const x=document.createElement('button');x.className='remove';x.textContent='×';x.onclick=()=>{d.tasks.splice(i,1);save();tasks();};li.append(b,sp,x);ul.append(li);});let n=d.tasks.length,k=d.tasks.filter(t=>t.done).length;$('#taskCount').textContent=`${k}/${n} дел`,$('#taskProgress').style.width=n?k/n*100+'%':'0%',$('#taskHint').textContent=n?(k===n?'Всё готово на сегодня ♡':`Уже сделано ${k} из ${n}.`):'Можно начать с чего-нибудь простого ♡';}
$('#taskForm').onsubmit=e=>{e.preventDefault();let i=$('#taskInput'),v=i.value.trim();if(v){day(today()).tasks.push({text:v,done:false});i.value='';save();tasks();}};
$('#clearTasks').onclick=()=>{day(today()).tasks=day(today()).tasks.filter(t=>!t.done);save();tasks();};
const moodNames={sunny:'Радостно',calm:'Спокойно',cloudy:'Обычно',tired:'Устала',rain:'Грустно'};
function mood(){let m=day(today()).mood;document.querySelectorAll('.moods button').forEach(b=>b.classList.toggle('selected',b.dataset.mood===m));$('#moodFeedback').textContent=m?`Сегодня: ${moodNames[m]}. Бережно отнесись к себе.`:'Можно ничего не объяснять. Просто отметь своё состояние.';}
document.querySelectorAll('.moods button').forEach(b=>b.onclick=()=>{day(today()).mood=b.dataset.mood;save();mood();calendar();});
function habits(){let d=day(today()),n=0;document.querySelectorAll('.habit').forEach(b=>{let on=!!d.habits[b.dataset.id];b.classList.toggle('checked',on);b.querySelector('b').textContent=on?'✓':'○';if(on)n++;});$('#habitSummary').textContent=n?`Отмечено ${n} из 5. Всё в твоём темпе.`:'Без гонки за идеальным днём.';}
document.querySelectorAll('.habit').forEach(b=>b.onclick=()=>{let d=day(today());d.habits[b.dataset.id]=!d.habits[b.dataset.id];save();habits();stats();});
function water(){ $('#waterCount').textContent=day(today()).water||0;}
$('#waterPlus').onclick=()=>{let d=day(today());d.water=Math.min(30,(d.water||0)+1);save();water();};$('#waterMinus').onclick=()=>{let d=day(today());d.water=Math.max(0,(d.water||0)-1);save();water();};
$('#quickNote').value=day(today()).note||'';$('#quickLength').textContent=$('#quickNote').value.length+' / 1500';$('#quickNote').oninput=e=>{day(today()).note=e.target.value;save();$('#quickLength').textContent=e.target.value.length+' / 1500';$('#quickSaved').textContent='Сохранено ♡';calendar();};
function timerShow(){let m=String(Math.floor(timerLeft/60)).padStart(2,'0'),s=String(timerLeft%60).padStart(2,'0');$('#timer').textContent=m+':'+s;}
function timerStop(){clearInterval(timerId);timerId=null;$('#timerStart').textContent='Продолжить';}
function timerReset(){timerStop();timerLeft=timerDuration;timerShow();$('#timerStart').textContent='Начать';}
document.querySelectorAll('.preset').forEach(b=>b.onclick=()=>{document.querySelectorAll('.preset').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');timerDuration=Number(b.dataset.min)*60;timerReset();});
$('#timerStart').onclick=()=>{if(timerId){timerStop();return;}if(!timerLeft)timerLeft=timerDuration;$('#timerStart').textContent='Пауза';timerId=setInterval(()=>{timerLeft--;timerShow();if(timerLeft<=0){timerStop();$('#timerStart').textContent='Начать снова';$('#timerMessage').textContent='Время вышло. Сделай небольшой перерыв ♡';}},1000);};
$('#timerReset').onclick=timerReset;
function tab(name){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.target===name));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===name));if(name==='calendar')calendar();if(name==='study')stats();}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.target));
function calendar(){let y=month.getFullYear(),m=month.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,total=new Date(y,m+1,0).getDate(),prev=new Date(y,m,0).getDate(),wrap=$('#calendarDays');$('#monthLabel').textContent=month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});wrap.innerHTML='';let count=Math.ceil((first+total)/7)*7;for(let i=0;i<count;i++){let dt,muted=false;if(i<first){dt=new Date(y,m-1,prev-first+i+1);muted=true;}else if(i>=first+total){dt=new Date(y,m+1,i-first-total+1);muted=true;}else dt=new Date(y,m,i-first+1);let key=dt.toLocaleDateString('sv-SE'),b=document.createElement('button'),d=db.days[key];b.className='calendar-day'+(muted?' muted-day':'')+(key===today()?' today':'')+(key===selectedDate?' selected':'');if(d&&(d.note||d.calendarNote||d.mood||d.tasks?.length))b.classList.add('has-data');b.textContent=dt.getDate();b.onclick=()=>{selectedDate=key;calendar();selectedDay();};wrap.append(b);}selectedDay();}
function selectedDay(){let d=db.days[selectedDate]||{};$('#selectedDateTitle').textContent=dateText(selectedDate);$('#selectedDateInfo').textContent=d.mood?`Настроение: ${moodNames[d.mood]}`:'Пока нет сохранённых отметок.';$('#calendarNote').value=d.calendarNote||'';}
$('#prevMonth').onclick=()=>{month.setMonth(month.getMonth()-1);calendar();};$('#nextMonth').onclick=()=>{month.setMonth(month.getMonth()+1);calendar();};$('#calendarNote').oninput=e=>{day(selectedDate).calendarNote=e.target.value;save();$('#calendarSave').textContent='Сохранено ♡';calendar();};
function collection(type){let ul=$('#'+type+'List');if(!ul)return;ul.innerHTML='';(db.collections[type]||[]).forEach((t,i)=>{let li=document.createElement('li');li.className='collection-item'+(t.done?' done':'');let b=document.createElement('button');b.className='round-check';b.textContent=t.done?'✓':'';b.onclick=()=>{t.done=!t.done;save();collection(type);};let sp=document.createElement('span');sp.className='item-text';sp.textContent=t.text;let x=document.createElement('button');x.className='remove';x.textContent='×';x.onclick=()=>{db.collections[type].splice(i,1);save();collection(type);};li.append(b,sp,x);ul.append(li);});}
document.querySelectorAll('.collection-form').forEach(f=>f.onsubmit=e=>{e.preventDefault();let i=f.querySelector('input'),v=i.value.trim(),type=f.dataset.type;if(v){db.collections[type].push({text:v,done:false});i.value='';save();collection(type);}});
function stats(){let names=[['water','Попить воды'],['break','Перерыв'],['air','Свежий воздух'],['tidy','Прибраться'],['kind','Приятное себе']],wrap=$('#habitStats');wrap.innerHTML='';names.forEach(([id,label])=>{let n=0;for(let k=0;k<7;k++){let d=new Date();d.setDate(d.getDate()-k);let key=d.toLocaleDateString('sv-SE');if(db.days[key]?.habits?.[id])n++;}let row=document.createElement('div');row.className='stat-row';row.innerHTML=`<span>${label}</span><div class="stat-track"><span style="width:${n/7*100}%"></span></div><b>${n}/7</b>`;wrap.append(row);});}
$('#studyForm').onsubmit=e=>{e.preventDefault();let subject=$('#studySubject').value.trim(),task=$('#studyTask').value.trim(),due=$('#studyDue').value;if(!subject||!task){toast('Заполни предмет и задание.');return;}db.study.push({subject,task,due,done:false});save();$('#studySubject').value='';$('#studyTask').value='';$('#studyDue').value='';studyRender();};
function studyRender(){let ul=$('#studyList');ul.innerHTML='';db.study.forEach((t,i)=>{let li=document.createElement('li');li.className='collection-item'+(t.done?' done':'');let b=document.createElement('button');b.className='round-check';b.textContent=t.done?'✓':'';b.onclick=()=>{t.done=!t.done;save();studyRender();};let sp=document.createElement('span');sp.className='item-text';sp.textContent=`${t.subject}: ${t.task}${t.due?' · до '+dateText(t.due):''}`;let x=document.createElement('button');x.className='remove';x.textContent='×';x.onclick=()=>{db.study.splice(i,1);save();studyRender();};li.append(b,sp,x);ul.append(li);});}
$('#birthdayForm').onsubmit=e=>{e.preventDefault();let name=$('#birthdayName').value.trim(),date=$('#birthdayDate').value;if(!name||!date){toast('Укажи имя и дату.');return;}db.birthdays.push({name,date});save();$('#birthdayName').value='';$('#birthdayDate').value='';birthdayRender();};
function birthdayRender(){let ul=$('#birthdayList');ul.innerHTML='';db.birthdays.sort((a,b)=>a.date.slice(5).localeCompare(b.date.slice(5))).forEach((x,i)=>{let li=document.createElement('li');li.className='collection-item';let sp=document.createElement('span');sp.className='item-text';sp.textContent=`${x.name} — ${new Date(x.date+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}`;let del=document.createElement('button');del.className='remove';del.textContent='×';del.onclick=()=>{db.birthdays.splice(i,1);save();birthdayRender();};li.append(sp,del);ul.append(li);});}
$('#journalEntry').value=db.journal[today()]||'';$('#journalLength').textContent=$('#journalEntry').value.length+' / 5000';$('#journalEntry').oninput=e=>{db.journal[today()]=e.target.value;save();$('#journalLength').textContent=e.target.value.length+' / 5000';$('#journalSaved').textContent='Сохранено ♡';};
document.querySelectorAll('.memory-input').forEach(i=>{i.value=(db.memories[today()]||['','',''])[Number(i.dataset.memory)]||'';i.oninput=()=>{db.memories[today()]=[...document.querySelectorAll('.memory-input')].map(x=>x.value);save();$('#memorySaved').textContent='Сохранено ♡';};});
function renderPhotos(){let wrap=$('#photoGallery');wrap.innerHTML='';db.photos.forEach((p,i)=>{let tile=document.createElement('div');tile.className='photo-tile';let img=document.createElement('img');img.src=p;let del=document.createElement('button');del.textContent='×';del.title='Удалить фото';del.onclick=()=>{db.photos.splice(i,1);save();renderPhotos();};tile.append(img,del);wrap.append(tile);});}
$('#photoInput').onchange=async e=>{let files=[...e.target.files];for(const f of files){if(!f.type.startsWith('image/'))continue;if(f.size>2*1024*1024){toast('Фото больше 2 МБ пропущено.');continue;}const data=await new Promise(resolve=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(f);});db.photos.push(data);}save();renderPhotos();e.target.value='';};
function roomRender(){let scene=$('#roomScene');scene.className='room-scene theme-'+db.room.theme;document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('selected',b.dataset.theme===db.room.theme));$('#roomDecor').textContent=db.room.decor.join(' ');}
document.querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{db.room.theme=b.dataset.theme;save();roomRender();});
document.querySelectorAll('.decor-buttons button').forEach(b=>b.onclick=()=>{db.room.decor.push(b.dataset.decor);save();roomRender();});
$('#clearDecor').onclick=()=>{db.room.decor=[];save();roomRender();};
$('#activityBtn').onclick=()=>{let a=['Сделай плейлист из пяти песен под своё настроение.','Нарисуй маленький рисунок за три минуты.','Переставь одну мелочь на своём столе.','Посмотри старые фотографии и выбери любимую.','Напиши себе записку на завтра.','Узнай один любопытный факт о чём-нибудь.','Устрой короткий перерыв без экрана.','Сфотографируй красивую деталь вокруг.','Завари любимый напиток и послушай одну песню.','Запиши идею для будущего проекта.','Наведи порядок в одной маленькой папке.'];$('#activityText').textContent=a[Math.floor(Math.random()*a.length)];};
$('#exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(db)],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='little-day-backup-'+today()+'.json';a.click();URL.revokeObjectURL(u);toast('Резервная копия скачана ♡');};
$('#importInput').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x||!x.days||!x.collections)throw 0;db={...empty,...x};save();location.reload();}catch{toast('Не удалось открыть эту копию.');}e.target.value='';};
init();tasks();mood();habits();water();timerShow();calendar();['watch','music','wish','idea','shopping','characters'].forEach(collection);studyRender();birthdayRender();stats();renderPhotos();roomRender();alue;
  save();
  $('#quickLength').textContent = e.target.value.length + ' / 1500';
  $('#quickSaved').textContent = 'Сохранено';
};

/* ================= FOCUS TIMER ================= */
let timerDuration = 25 * 60;
let timerLeft = timerDuration;
let timerInterval = null;

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function updateTimerDisplay() {
  $('#timer').textContent = formatTime(timerLeft);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  $('#timerStart').textContent = 'Продолжить';
}

function resetTimer() {
  stopTimer();
  timerLeft = timerDuration;
  updateTimerDisplay();
  $('#timerStart').textContent = 'Запустить';
  $('#timerMessage').textContent = '';
}

$$('.preset-chip').forEach(btn => {
  btn.onclick = () => {
    $$('.preset-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    timerDuration = Number(btn.dataset.min) * 60;
    resetTimer();
  };
});

$('#timerStart').onclick = () => {
  if (timerInterval) {
    stopTimer();
    return;
  }
  if (timerLeft <= 0) timerLeft = timerDuration;
  $('#timerStart').textContent = 'Пауза';
  $('#timerMessage').textContent = 'Идет фокус...';

  timerInterval = setInterval(() => {
    timerLeft--;
    updateTimerDisplay();
    if (timerLeft <= 0) {
      stopTimer();
      playChime();
      $('#timerStart').textContent = 'Запустить';
      $('#timerMessage').textContent = 'Время вышло! Сделай короткую паузу.';
      toast('Сессия фокуса завершена ✨');
    }
  }, 1000);
};

$('#timerReset').onclick = resetTimer;

/* ================= RANDOM ACTIVITY PROMPT ================= */
const activities = [
  'Завари чай или кофе и проведи 5 минут без экрана у окна.',
  'Включи одну любимую песню и просто послушай её в тишине.',
  'Наведи порядок в одном ящике или протри клавиатуру.',
  'Сделай легкую растяжку шеи и плеч.',
  'Напиши теплое короткое сообщение человеку, о котором вспоминала.',
  'Запиши одну идею для выходного дня.'
];
$('#activityBtn').onclick = () => {
  $('#activityText').textContent = activities[Math.floor(Math.random() * activities.length)];
};

/* ================= CALENDAR ================= */
let currentCalMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = today();

function renderCalendar() {
  const y = currentCalMonth.getFullYear();
  const m = currentCalMonth.getMonth();
  $('#monthLabel').textContent = currentCalMonth.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });

  const firstDayIndex = (new Date(y, m, 1).getDay() + 6) % 7;
  const totalDays = new Date(y, m + 1, 0).getDate();
  const prevTotalDays = new Date(y, m, 0).getDate();
  const wrap = $('#calendarDays');
  wrap.innerHTML = '';

  const totalCells = Math.ceil((firstDayIndex + totalDays) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    let cellDate, isOther = false;
    if (i < firstDayIndex) {
      cellDate = new Date(y, m - 1, prevTotalDays - firstDayIndex + i + 1);
      isOther = true;
    } else if (i >= firstDayIndex + totalDays) {
      cellDate = new Date(y, m + 1, i - firstDayIndex - totalDays + 1);
      isOther = true;
    } else {
      cellDate = new Date(y, m, i - firstDayIndex + 1);
    }

    const dateKey = cellDate.toLocaleDateString('sv-SE');
    const btn = document.createElement('button');
    btn.className = 'cal-day-cell' + 
      (isOther ? ' other-month' : '') +
      (dateKey === today() ? ' today' : '') +
      (dateKey === selectedDate ? ' selected' : '');

    const dayData = db.days[dateKey];
    if (dayData && (dayData.note || dayData.calendarNote || dayData.mood || dayData.tasks?.length)) {
      btn.classList.add('has-data');
    }

    btn.textContent = cellDate.getDate();
    btn.onclick = () => {
      selectedDate = dateKey;
      renderCalendar();
      renderSelectedDay();
    };

    wrap.append(btn);
  }
  renderSelectedDay();
}

function renderSelectedDay() {
  const d = db.days[selectedDate] || {};
  const prettyDate = new Date(selectedDate + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#selectedDateTitle').textContent = prettyDate;

  const moodText = d.mood ? `Настроение: ${moodPhrases[d.mood] || d.mood}` : 'Нет отметки настроения';
  const tasksText = d.tasks?.length ? `· Дел в этот день: ${d.tasks.length}` : '';
  $('#selectedDateInfo').textContent = `${moodText} ${tasksText}`;

  $('#calendarNote').value = d.calendarNote || '';
}

$('#calendarNote').oninput = (e) => {
  day(selectedDate).calendarNote = e.target.value;
  save();
  $('#calendarSave').textContent = 'Сохранено';
};

$('#prevMonth').onclick = () => {
  currentCalMonth.setMonth(currentCalMonth.getMonth() - 1);
  renderCalendar();
};
$('#nextMonth').onclick = () => {
  currentCalMonth.setMonth(currentCalMonth.getMonth() + 1);
  renderCalendar();
};

/* ================= COLLECTIONS ================= */
let activeCollection = 'watch';
const collTitles = {
  watch: 'Фильмы и сериалы',
  music: 'Музыкальный треклист',
  wish: 'Список желаний',
  idea: 'Идеи и проекты',
  shopping: 'Список покупок',
  characters: 'Персонажи & Заметки'
};

function renderCollections() {
  $('#activeCollTitle').textContent = collTitles[activeCollection] || 'Коллекция';
  const list = $('#activeCollList');
  list.innerHTML = '';
  const items = db.collections[activeCollection] || [];
  $('#collCount').textContent = `${items.length} записей`;

  items.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'list-row' + (item.done ? ' done' : '');

    const check = document.createElement('button');
    check.className = 'check-box';
    check.textContent = item.done ? '✓' : '';
    check.onclick = () => {
      item.done = !item.done;
      save();
      renderCollections();
    };

    const span = document.createElement('span');
    span.className = 'item-label';
    span.textContent = item.text;

    const del = document.createElement('button');
    del.className = 'item-del-btn';
    del.innerHTML = '&times;';
    del.onclick = () => {
      items.splice(idx, 1);
      save();
      renderCollections();
    };

    li.append(check, span, del);
    list.append(li);
  });
}

$$('.filter-chip').forEach(btn => {
  btn.onclick = () => {
    $$('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCollection = btn.dataset.type;
    renderCollections();
  };
});

$('#collectionForm').onsubmit = (e) => {
  e.preventDefault();
  const inp = $('#collectionInput');
  const text = inp.value.trim();
  if (text) {
    if (!db.collections[activeCollection]) db.collections[activeCollection] = [];
    db.collections[activeCollection].push({ text, done: false });
    inp.value = '';
    save();
    renderCollections();
  }
};

/* ================= STUDY & DEADLINES ================= */
function renderStudy() {
  const list = $('#studyList');
  list.innerHTML = '';
  const todayStr = today();

  db.study.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'list-row' + (item.done ? ' done' : '');

    const check = document.createElement('button');
    check.className = 'check-box';
    check.textContent = item.done ? '✓' : '';
    check.onclick = () => {
      item.done = !item.done;
      save();
      renderStudy();
    };

    const span = document.createElement('span');
    span.className = 'item-label';
    span.innerHTML = `<strong>${item.subject}</strong>: ${item.task}`;

    if (item.due) {
      const diffDays = Math.ceil((new Date(item.due + 'T00:00:00') - new Date(todayStr + 'T00:00:00')) / (1000 * 60 * 60 * 24));
      const badgeEl = document.createElement('span');
      badgeEl.className = 'deadline-badge' + (diffDays <= 2 && !item.done ? ' urgent' : '');
      badgeEl.textContent = diffDays === 0 ? 'Сегодня' : diffDays > 0 ? `Через ${diffDays} дн.` : 'Просрочено';
      li.append(check, span, badgeEl);
    } else {
      li.append(check, span);
    }

    const del = document.createElement('button');
    del.className = 'item-del-btn';
    del.innerHTML = '&times;';
    del.onclick = () => {
      db.study.splice(idx, 1);
      save();
      renderStudy();
    };

    li.append(del);
    list.append(li);
  });
}

$('#studyForm').onsubmit = (e) => {
  e.preventDefault();
  const subject = $('#studySubject').value.trim();
  const task = $('#studyTask').value.trim();
  const due = $('#studyDue').value;
  if (!subject || !task) {
    toast('Укажи предмет и описание дела.');
    return;
  }
  db.study.push({ subject, task, due, done: false });
  save();
  $('#studySubject').value = '';
  $('#studyTask').value = '';
  $('#studyDue').value = '';
  renderStudy();
};

/* ================= BIRTHDAYS WITH DAYS COUNTDOWN ================= */
function renderBirthdays() {
  const list = $('#birthdayList');
  list.innerHTML = '';
  const now = new Date();

  const sorted = [...db.birthdays].map(item => {
    const bDate = new Date(item.date + 'T12:00:00');
    let next = new Date(now.getFullYear(), bDate.getMonth(), bDate.getDate());
    if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      next.setFullYear(now.getFullYear() + 1);
    }
    const diff = Math.ceil((next - now) / (1000 * 60 * 60 * 24));
    return { ...item, diffDays: diff, nextDate: next };
  }).sort((a, b) => a.diffDays - b.diffDays);

  sorted.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-row';

    const span = document.createElement('span');
    span.className = 'item-label';
    const dateFormatted = new Date(item.date + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    span.textContent = `${item.name} — ${dateFormatted}`;

    const badge = document.createElement('span');
    badge.className = 'deadline-badge' + (item.diffDays <= 3 ? ' urgent' : '');
    badge.textContent = item.diffDays === 0 ? 'Сегодня! 🎉' : `через ${item.diffDays} дн.`;

    const del = document.createElement('button');
    del.className = 'item-del-btn';
    del.innerHTML = '&times;';
    del.onclick = () => {
      const originalIdx = db.birthdays.findIndex(b => b.name === item.name && b.date === item.date);
      if (originalIdx > -1) db.birthdays.splice(originalIdx, 1);
      save();
      renderBirthdays();
    };

    li.append(span, badge, del);
    list.append(li);
  });
}

$('#birthdayForm').onsubmit = (e) => {
  e.preventDefault();
  const name = $('#birthdayName').value.trim();
  const date = $('#birthdayDate').value;
  if (!name || !date) {
    toast('Укажи имя и дату.');
    return;
  }
  db.birthdays.push({ name, date });
  save();
  $('#birthdayName').value = '';
  $('#birthdayDate').value = '';
  renderBirthdays();
};

/* ================= HABIT STATS ================= */
function renderHabitStats() {
  const names = [
    ['water', 'Вода'],
    ['break', 'Перерывы'],
    ['air', 'Свежий воздух'],
    ['tidy', 'Порядок'],
    ['kind', 'Забота о себе']
  ];
  const wrap = $('#habitStats');
  wrap.innerHTML = '';

  names.forEach(([id, title]) => {
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('sv-SE');
      if (db.days[key]?.habits?.[id]) count++;
    }

    const row = document.createElement('div');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '120px 1fr 34px';
    row.style.alignItems = 'center';
    row.style.gap = '10px';
    row.style.fontSize = '12.5px';

    row.innerHTML = `
      <span>${title}</span>
      <div class="meter-wrap" style="margin: 0;">
        <div class="meter-fill" style="width: ${(count / 7 * 100)}%;"></div>
      </div>
      <span style="font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted); text-align: right;">${count}/7</span>
    `;
    wrap.append(row);
  });
}

/* ================= JOURNAL & MEMORIES ================= */
const journalArea = $('#journalEntry');
journalArea.value = db.journal[today()] || '';
$('#journalLength').textContent = journalArea.value.length + ' / 5000';
journalArea.oninput = (e) => {
  db.journal[today()] = e.target.value;
  save();
  $('#journalLength').textContent = e.target.value.length + ' / 5000';
  $('#journalSaved').textContent = 'Сохранено';
};

$$('.memory-input').forEach(inp => {
  const idx = Number(inp.dataset.memory);
  inp.value = (db.memories[today()] || ['', '', ''])[idx] || '';
  inp.oninput = () => {
    db.memories[today()] = [...$$('.memory-input')].map(i => i.value);
    save();
    $('#memorySaved').textContent = 'Сохранено';
  };
});

function renderPhotos() {
  const wrap = $('#photoGallery');
  wrap.innerHTML = '';
  db.photos.forEach((src, idx) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';

    const img = document.createElement('img');
    img.src = src;

    const del = document.createElement('button');
    del.className = 'gallery-del';
    del.innerHTML = '&times;';
    del.onclick = () => {
      db.photos.splice(idx, 1);
      save();
      renderPhotos();
    };

    item.append(img, del);
    wrap.append(item);
  });
}

$('#photoInput').onchange = async (e) => {
  const files = [...e.target.files];
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    if (f.size > 2 * 1024 * 1024) {
      toast('Изображения больше 2 МБ пропускаются.');
      continue;
    }
    const dataUrl = await new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(f);
    });
    db.photos.push(dataUrl);
  }
  save();
  renderPhotos();
  e.target.value = '';
};

/* ================= BACKUP & RESTORE ================= */
$('#exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `little-day-backup-${today()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Резервная копия скачана');
};

$('#importInput').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = JSON.parse(text);
    if (!imported || typeof imported !== 'object') throw new Error();
    db = { ...defaultDB, ...imported };
    save();
    location.reload();
  } catch {
    toast('Ошибка при чтении файла резервной копии.');
  }
  e.target.value = '';
};

/* ================= INITIALIZATION ================= */
initHeader();
renderTasks();
renderMood();
renderHabits();
renderWater();
updateTimerDisplay();
renderCalendar();
renderCollections();
renderStudy();
renderBirthdays();
renderHabitStats();
renderPhotos();
