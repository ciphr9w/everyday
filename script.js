/* ================= DATA & STORE ================= */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const today = () => new Date().toLocaleDateString('sv-SE');
const KEY = 'little-day-v3';

const defaultDB = {
  days: {},
  collections: { watch: [], music: [], wish: [], idea: [], shopping: [], characters: [] },
  study: [],
  birthdays: [],
  journal: {},
  memories: {},
  photos: [],
  theme: 'warm'
};

let db;
try {
  db = { ...defaultDB, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  db.days = db.days || {};
  db.collections = { ...defaultDB.collections, ...(db.collections || {}) };
} catch {
  db = { ...defaultDB };
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {
    toast('Локальная память заполнена. Можно удалить тяжелые фото или экспортировать копию.');
  }
}

function day(d) {
  return db.days[d] || (db.days[d] = { tasks: [], habits: {}, water: 0, mood: '', note: '', calendarNote: '' });
}

function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ================= THEME SWITCHER ================= */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = $('#themeIcon');
  if (icon) icon.textContent = theme === 'dark' ? '☼' : '◐';
  db.theme = theme;
  save();
}
applyTheme(db.theme || 'warm');
$('#themeToggle').onclick = () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'warm' : 'dark');
};

/* ================= HEADER & QUOTES ================= */
function initHeader() {
  const now = new Date();
  $('#headerDate').textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const h = now.getHours();
  const greet = h < 5 ? 'Доброй ночи.' : h < 12 ? 'Доброе утро.' : h < 18 ? 'Хорошего дня.' : 'Уютного вечера.';
  $('#greeting').textContent = greet;

  const quotes = [
    'Маленькие шаги тоже ведут вперёд.',
    'Всегда можно остановиться, выдохнуть и начать заново.',
    'Пусть сегодня найдётся время для приятной мелочи.',
    'Твой собственный темп — самый правильный.',
    'Обычные спокойные дни со временем становятся самыми дорогими воспоминаниями.',
    'Отдых — это тоже важная и нужная часть работы.'
  ];
  $('#quoteText').textContent = quotes[Math.floor(Date.now() / 86400000) % quotes.length];
  $('#newQuote').onclick = () => {
    $('#quoteText').textContent = quotes[Math.floor(Math.random() * quotes.length)];
  };
}

/* ================= AMBIENT SOUNDS (Web Audio API) ================= */
let audioCtx = null;
let currentSoundNode = null;
let activeSoundType = null;

function playSoundscape(type) {
  if (activeSoundType === type) {
    stopSoundscape();
    return;
  }
  stopSoundscape();

  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  activeSoundType = type;
  $$('.sound-chip').forEach(c => c.classList.toggle('playing', c.dataset.sound === type));

  const bufferSize = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === 'rain') {
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + (0.02 * white)) / 1.02;
      last = data[i];
      data[i] *= 3.5;
    }
  } else if (type === 'fire') {
    for (let i = 0; i < bufferSize; i++) {
      const pop = Math.random() > 0.998 ? (Math.random() * 2 - 1) * 0.8 : (Math.random() * 2 - 1) * 0.05;
      data[i] = pop;
    }
  } else if (type === 'noise') {
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = type === 'fire' ? 'bandpass' : 'lowpass';
  filter.frequency.value = type === 'rain' ? 800 : type === 'fire' ? 1200 : 1500;

  const gain = audioCtx.createGain();
  gain.gain.value = type === 'rain' ? 0.35 : 0.25;

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start();

  currentSoundNode = { noise, gain };
}

function stopSoundscape() {
  if (currentSoundNode) {
    try { currentSoundNode.noise.stop(); } catch (e) {}
    currentSoundNode = null;
  }
  activeSoundType = null;
  $$('.sound-chip').forEach(c => c.classList.remove('playing'));
}

$$('.sound-chip').forEach(btn => {
  btn.onclick = () => playSoundscape(btn.dataset.sound);
});

function playChime() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.2);
  } catch (e) {}
}

/* ================= NAVIGATION TABS ================= */
$$('.nav-tab').forEach(tab => {
  tab.onclick = () => {
    $$('.nav-tab').forEach(t => t.classList.remove('active'));
    $$('.view-content').forEach(v => v.classList.remove('active'));
    tab.classList.add('active');
    const target = $('#' + tab.dataset.target);
    if (target) target.classList.add('active');

    if (tab.dataset.target === 'calendar') renderCalendar();
    if (tab.dataset.target === 'study') { renderStudy(); renderBirthdays(); renderHabitStats(); }
  };
});

/* ================= TASKS ================= */
function renderTasks() {
  const d = day(today());
  const list = $('#taskList');
  list.innerHTML = '';

  d.tasks.forEach((t, idx) => {
    const li = document.createElement('li');
    li.className = 'list-row' + (t.done ? ' done' : '');

    const check = document.createElement('button');
    check.className = 'check-box';
    check.textContent = t.done ? '✓' : '';
    check.onclick = () => {
      t.done = !t.done;
      save();
      renderTasks();
    };

    const span = document.createElement('span');
    span.className = 'item-label';
    span.textContent = t.text;

    const del = document.createElement('button');
    del.className = 'item-del-btn';
    del.innerHTML = '&times;';
    del.title = 'Удалить';
    del.onclick = () => {
      d.tasks.splice(idx, 1);
      save();
      renderTasks();
    };

    li.append(check, span, del);
    list.append(li);
  });

  const total = d.tasks.length;
  const done = d.tasks.filter(t => t.done).length;
  $('#taskCount').textContent = `${done} / ${total}`;
  $('#taskProgress').style.width = total ? (done / total * 100) + '%' : '0%';
}

$('#taskForm').onsubmit = (e) => {
  e.preventDefault();
  const input = $('#taskInput');
  const val = input.value.trim();
  if (val) {
    day(today()).tasks.push({ text: val, done: false });
    input.value = '';
    save();
    renderTasks();
  }
};

$('#clearTasks').onclick = () => {
  day(today()).tasks = day(today()).tasks.filter(t => !t.done);
  save();
  renderTasks();
};

/* ================= MOOD ================= */
const moodPhrases = {
  sunny: 'Отличный ресурс. Делись теплом и береги это чувство.',
  calm: 'Ровный и ясный день. Прекрасное время для размеренных дел.',
  cloudy: 'Обычный день. Не требуй от себя сверхпродуктивности.',
  tired: 'Усталость — это сигнал отдохнуть. Замедлись и не перегружай себя.',
  rain: 'Трудный день. Позволь себе передышку и будь к себе добрее.'
};

function renderMood() {
  const m = day(today()).mood;
  $$('.mood-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.mood === m);
  });
  $('#moodFeedback').textContent = m ? moodPhrases[m] : 'Отметь, как ты чувствуешь себя сейчас.';
}

$$('.mood-option').forEach(opt => {
  opt.onclick = () => {
    day(today()).mood = opt.dataset.mood;
    save();
    renderMood();
  };
});

/* ================= HABITS ================= */
function renderHabits() {
  const d = day(today());
  let doneCount = 0;
  $$('.habit-item').forEach(el => {
    const id = el.dataset.id;
    const isDone = !!d.habits[id];
    el.classList.toggle('done', isDone);
    el.querySelector('.habit-status-pill').textContent = isDone ? '✓' : '○';
    if (isDone) doneCount++;
  });
  $('#habitSummary').textContent = `${doneCount} из 5`;
}

$$('.habit-item').forEach(el => {
  el.onclick = () => {
    const id = el.dataset.id;
    const d = day(today());
    d.habits[id] = !d.habits[id];
    save();
    renderHabits();
    renderHabitStats();
  };
});

/* ================= WATER BALANCE ================= */
function renderWater() {
  const count = day(today()).water || 0;
  $('#waterCount').textContent = count;
  const wrap = $('#waterDrops');
  wrap.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const drop = document.createElement('div');
    drop.className = 'water-drop' + (i < count ? ' filled' : '');
    drop.onclick = () => {
      day(today()).water = i + 1;
      save();
      renderWater();
    };
    wrap.append(drop);
  }
}

$('#waterPlus').onclick = () => {
  const d = day(today());
  d.water = Math.min(16, (d.water || 0) + 1);
  save();
  renderWater();
};
$('#waterMinus').onclick = () => {
  const d = day(today());
  d.water = Math.max(0, (d.water || 0) - 1);
  save();
  renderWater();
};

/* ================= QUICK NOTE ================= */
const noteArea = $('#quickNote');
noteArea.value = day(today()).note || '';
$('#quickLength').textContent = noteArea.value.length + ' / 1500';
noteArea.oninput = (e) => {
  day(today()).note = e.target.value;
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
