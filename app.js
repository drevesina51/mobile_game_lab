"use strict";
/* Фишинг-детектив - логика игры (ванильный JS, без зависимостей) */

// Контент: 24 сообщения, 4 уровня (все названия вымышлены)
const MESSAGES = [
  // Уровень 1: лёгкие (6)
  { level: 1, avatar: "🏦", sender: "СеверБанк", channel: "SMS · 09:41",
    text: "СеверБанк: Ваш счёт пополнен на 5 000 ₽. Остаток: 12 340 ₽. Если это не вы — позвоните в банк по номеру на карте.",
    isPhishing: false,
    explain: "Это настоящее сообщение: нет ссылок, нет срочности и просьбы ввести данные. Банк просто информирует.",
    flags: ["Нет ссылок", "Нет срочности", "Просит позвонить на карту"] },
  { level: 1, avatar: "📱", sender: "Неизвестный номер", channel: "SMS · 10:02",
    text: "СРОЧНО! Ваша карта заблокирована! Перейдите по ссылке и введите код из SMS: http://sewer-bank.xyz",
    isPhishing: true,
    explain: "Классический фишинг: пугают блокировкой, гонят по ссылке на левый домен и просят код. Никогда не вводи код по ссылке из SMS.",
    flags: ["Срочность", "Странная ссылка", "Просят код"] },
  { level: 1, avatar: "📦", sender: "Маркет «Всё»", channel: "Email · 11:15",
    text: "Здравствуйте! Ваш заказ №1234 уже в пути и прибудет завтра до 18:00. Отследить можно в приложении.",
    isPhishing: false,
    explain: "Настоящее письмо: спокойный тон, номер заказа, нет ссылок и просьб оплатить что-то ещё.",
    flags: ["Спокойный тон", "Нет ссылок", "Есть номер заказа"] },
  { level: 1, avatar: "👩", sender: "Мама", channel: "Мессенджер · 12:30",
    text: "Привет! Это я, мама. Переведи 2000 ₽ на этот номер, я в беде, никому не говори!",
    isPhishing: true,
    explain: "Социальная инженерия: эмоция, срочность и «никому не говори». Проверь личность другим способом — позвони на известный номер.",
    flags: ["Эмоция", "Срочность", "«Никому не говори»"] },
  { level: 1, avatar: "📬", sender: "Почта «Письмо»", channel: "SMS · 13:10",
    text: "Ваше письмо прибыло в отделение. Забрать можно с паспортом и номером извещения 123456.",
    isPhishing: false,
    explain: "Настоящее сообщение: нет ссылок и просьб оплатить. Просят прийти с паспортом — так и должно быть.",
    flags: ["Нет ссылок", "Просит паспорт, а не данные карты"] },
  { level: 1, avatar: "🎮", sender: "Игра «Танки»", channel: "Email · 14:00",
    text: "Ваш аккаунт будет удалён! Введите пароль от игры по ссылке, чтобы сохранить прогресс.",
    isPhishing: true,
    explain: "Угроза удаления и просьба ввести пароль по ссылке — классика фишинга. Пароль никогда не вводят по ссылке из письма.",
    flags: ["Угроза удаления", "Просят пароль по ссылке"] },
  // Уровень 2: средние (6)
  { level: 2, avatar: "✉️", sender: "support@sewerbank-secure.com", channel: "Email · 13:05",
    text: "Подтвердите вход в аккаунт. Введите логин и пароль по ссылке, иначе аккаунт будет удалён через 24 часа.",
    isPhishing: true,
    explain: "Домен sewerbank-secure.com — не настоящий банк. Угроза удаления и просьба ввести пароль по ссылке — признаки фишинга.",
    flags: ["Похожий домен", "Угроза удаления", "Просят пароль"] },
  { level: 2, avatar: "🏛️", sender: "ГосПортал", channel: "Уведомление · 14:20",
    text: "ГосПортал: вам пришло письмо. Зайдите в приложение и проверьте раздел «Уведомления».",
    isPhishing: false,
    explain: "Настоящее уведомление: не ведёт по ссылке, а просит открыть приложение самому. Так и должно быть.",
    flags: ["Без ссылок", "Просит открыть приложение"] },
  { level: 2, avatar: "🔢", sender: "СеверБанк", channel: "SMS · 15:00",
    text: "Ваш код подтверждения: 482 913. Никому не сообщайте этот код.",
    isPhishing: false,
    explain: "Сам код — не фишинг, если вы его только что запросили. Но никому его не диктуй: это ключ от аккаунта.",
    flags: ["Вы сами запросили код", "Предупреждение «никому»"] },
  { level: 2, avatar: "🧑‍💼", sender: "Иван (коллега)", channel: "Мессенджер · 15:40",
    text: "Скинь, пожалуйста, код из SMS, который только что пришёл. Это я, срочно!",
    isPhishing: true,
    explain: "Так крадут аккаунты: «коллега» просит код подтверждения. Код из SMS никому не отправляй — даже «коллеге».",
    flags: ["Просят код из SMS", "Срочность"] },
  { level: 2, avatar: "💼", sender: "Работа мечты", channel: "Мессенджер · 16:20",
    text: "Вы отобраны на вакансию! Оплатите комиссию 500 ₽, чтобы получить доступ к вакансии.",
    isPhishing: true,
    explain: "Схема «работа за деньги»: настоящие работодатели не просят комиссию за доступ к вакансии. Это мошенничество.",
    flags: ["Оплата за работу", "Срочность"] },
  { level: 2, avatar: "🏦", sender: "СеверБанк", channel: "Уведомление приложения · 17:00",
    text: "Выписка готова. Посмотреть можно в разделе «История» в приложении.",
    isPhishing: false,
    explain: "Настоящее уведомление: без ссылок, действие — в приложении. Спокойно и безопасно.",
    flags: ["Без ссылок", "Действие в приложении"] },
  // Уровень 3: сложные (6)
  { level: 3, avatar: "🎁", sender: "Выигрыш!", channel: "Email · 16:10",
    text: "Поздравляем! Вы выиграли iPhone 15! Нажмите сюда и оплатите доставку 199 ₽ картой в течение часа.",
    isPhishing: true,
    explain: "Призовая схема: «вы выиграли» + «оплатите доставку» + «за час». Настоящие розыгрыши не просят карту за доставку по ссылке.",
    flags: ["«Вы выиграли»", "Оплата по ссылке", "Срочность"] },
  { level: 3, avatar: "🚚", sender: "Доставка «Быстро»", channel: "SMS · 17:25",
    text: "Ваш заказ прибыл в пункт выдачи. Покажите код 8472 на кассе. Подробнее — в приложении.",
    isPhishing: false,
    explain: "Настоящее сообщение: код для кассы (не для ввода на сайте), нет ссылок, спокойный тон.",
    flags: ["Код для кассы", "Нет ссылок"] },
  { level: 3, avatar: "📎", sender: "Бухгалтерия", channel: "Email · 18:00",
    text: "Добрый день! Срочно откройте счёт и отправьте подписанный файл: Счёт_2026.pdf.exe",
    isPhishing: true,
    explain: "Вложение .pdf.exe — это программа под видом документа. Не открывай неожиданные файлы, особенно с двойным расширением.",
    flags: ["Файл .pdf.exe", "Неожиданное вложение"] },
  { level: 3, avatar: "🔔", sender: "СеверБанк", channel: "Уведомление приложения · 19:05",
    text: "Подозрительная попытка входа с нового устройства. Если это не вы, заблокируйте вход в приложении.",
    isPhishing: false,
    explain: "Настоящее предупреждение: действие предлагается сделать в приложении, а не по ссылке. Так безопасно.",
    flags: ["Действие в приложении", "Без ссылок"] },
  { level: 3, avatar: "🛒", sender: "Маркет «Всё»", channel: "SMS · 19:40",
    text: "Ваш заказ отменён! Вернём деньги только если вы перейдёте по ссылке и введёте данные карты.",
    isPhishing: true,
    explain: "Схема «возврат денег»: просят ввести данные карты по ссылке. Возврат всегда делают в приложении, а не по ссылке.",
    flags: ["Возврат по ссылке", "Просят данные карты"] },
  { level: 3, avatar: "🏫", sender: "Школа №5", channel: "Мессенджер · 20:00",
    text: "Родительское собрание в четверг в 18:00, кабинет 204. Вопросы — классному руководителю.",
    isPhishing: false,
    explain: "Настоящее сообщение: информация без ссылок, без денег и без просьб о данных. Просто время и место.",
    flags: ["Нет ссылок", "Нет просьб о деньгах"] },
  // Уровень 4: эксперт (6)
  { level: 4, avatar: "📷", sender: "Фотосервис", channel: "Email · 09:15",
    text: "Ваши фото скоро будут удалены! Нажмите и войдите, чтобы сохранить. Вход: http://fotoservis-login.xyz",
    isPhishing: true,
    explain: "Похожий домен fotoservis-login.xyz и вход по ссылке — фишинг. Входи только через официальное приложение или сайт, набранный вручную.",
    flags: ["Похожий домен", "Вход по ссылке"] },
  { level: 4, avatar: "🚗", sender: "Парковка «Город»", channel: "SMS · 10:30",
    text: "Оплата парковки прошла успешно. Чек доступен в приложении.",
    isPhishing: false,
    explain: "Настоящее подтверждение: спокойный тон, нет ссылок и срочности. Чек — в приложении.",
    flags: ["Подтверждение", "Нет ссылок"] },
  { level: 4, avatar: "🗳️", sender: "Голосование", channel: "Мессенджер · 11:45",
    text: "Проголосуйте за нашего кандидата! Введите код из SMS на сайте голосования.",
    isPhishing: true,
    explain: "Схема «голосование»: код из SMS вводят на чужом сайте и крадут аккаунт. Код из SMS — только для себя.",
    flags: ["Просят код из SMS", "Сторонний сайт"] },
  { level: 4, avatar: "💡", sender: "Энерго «Свет»", channel: "Email · 12:20",
    text: "Показания счётчика приняты. Следующий срок передачи — 25 числа. Передать можно в приложении.",
    isPhishing: false,
    explain: "Настоящее письмо: без ссылок, действие — в приложении. Спокойно и по делу.",
    flags: ["Без ссылок", "Действие в приложении"] },
  { level: 4, avatar: "📞", sender: "Служба безопасности", channel: "SMS · 13:50",
    text: "С вашего номера был звонок мошенникам! Назовите код из SMS, чтобы подтвердить, что это не вы.",
    isPhishing: true,
    explain: "Обратная психология: пугают «звонком мошенникам» и просят код. Код из SMS никому не называй — даже «службе безопасности».",
    flags: ["Просят код", "Пугают звонком"] },
  { level: 4, avatar: "📚", sender: "Библиотека", channel: "Уведомление · 15:10",
    text: "Книга «Атлант» будет готова к выдаче завтра. Приходите с читательским билетом.",
    isPhishing: false,
    explain: "Настоящее уведомление: просто информация, без ссылок, денег и данных. Всё спокойно.",
    flags: ["Нет ссылок", "Нет просьб о данных"] },
];

const LEVEL_TIME = { 1: 20, 2: 15, 3: 12, 4: 10 }; // секунд на вопрос
const TOTAL = MESSAGES.length; // 24

// Бейджи
const BADGES = {
  first:     { emoji: "🎬", name: "Первый шаг", desc: "Завершить игру" },
  detective: { emoji: "🔎", name: "Детектив", desc: "20+ правильных" },
  pro:       { emoji: "🛡️", name: "Фишинг-детектив", desc: "22+ правильных" },
  perfect:   { emoji: "💎", name: "Без ошибок", desc: "24/24 правильно" },
  fast:      { emoji: "⚡", name: "Скорость света", desc: "Ответить быстрее 3 сек" },
  streak3:   { emoji: "🔥", name: "Серия", desc: "3 правильных подряд" },
  streak5:   { emoji: "🌋", name: "Несгибаемый", desc: "5 правильных подряд" },
  comeback:  { emoji: "💪", name: "Стойкий", desc: "Правильно после ошибки" },
  careful:   { emoji: "🧐", name: "Осторожный", desc: "Не попасться на фишинг" },
};

// Миссии
const MISSIONS = [
  { id: "m1", text: "Разобрать 10 сообщений", check: (s) => s.answered >= 10 },
  { id: "m2", text: "Сделать серию из 3 правильных", check: (s) => s.bestStreak >= 3 },
  { id: "m3", text: "Набрать 1 500 очков", check: (s) => s.score >= 1500 },
  { id: "m4", text: "Пройти все 24 сообщения", check: (s) => s.answered >= TOTAL },
  { id: "m5", text: "Заработать 3 бейджа", check: (s) => s.badges.size >= 3 },
];

// Состояние
const state = {
  idx: 0, order: [], score: 0, streak: 0, bestStreak: 0, correct: 0, answered: 0,
  badges: new Set(), mistakes: [], timerId: null, timeLeft: 0, timeTotal: 0,
  locked: false, muted: false, hadMistake: false, phishingCaught: 0, phishingTotal: 0,
  hintUsed: false, stars: 0,
};
try { state.muted = localStorage.getItem("fd_muted") === "1"; } catch (e) {}
let best = 0;
try { best = Number(localStorage.getItem("fd_best") || 0); } catch (e) {}

// DOM
const $ = (id) => document.getElementById(id);
const els = {
  start: $("screen-start"), game: $("screen-game"), final: $("screen-final"), review: $("screen-review"),
  hudScore: $("hud-score"), hudStreak: $("hud-streak"), hudLevel: $("hud-level"), hudCount: $("hud-count"),
  progressFill: $("progress-fill"), progressText: $("progress-text"),
  timerFill: $("timer-fill"), timerText: $("timer-text"),
  avatar: $("msg-avatar"), sender: $("msg-sender"), channel: $("msg-channel"),
  level: $("msg-level"), text: $("msg-text"), card: $("msg-card"),
  msgHint: $("msg-hint"), btnHint: $("btn-hint"),
  btnPhishing: $("btn-phishing"), btnReal: $("btn-real"),
  overlay: $("overlay-feedback"), sheet: $("feedback-sheet"),
  fbIcon: $("fb-icon"), fbTitle: $("fb-title"), fbScore: $("fb-score"),
  fbText: $("fb-text"), fbFlags: $("fb-flags"), btnNext: $("btn-next"),
  toast: $("toast"), toastEmoji: $("toast-emoji"), toastTitle: $("toast-title"), toastText: $("toast-text"),
  bestLine: $("best-line"),
};

function showScreen(name) {
  [els.start, els.game, els.final, els.review].forEach((s) => s.classList.add("hidden"));
  ({ start: els.start, game: els.game, final: els.final, review: els.review })[name].classList.remove("hidden");
  window.scrollTo({ top: 0 });
}

// Звук (Web Audio, без файлов)
let audioCtx = null;
function beep(freq, dur, type = "sine", delay = 0) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const sfx = {
  click: () => beep(600, 0.08),
  correct: () => { beep(660, 0.12); beep(880, 0.18, "sine", 0.08); },
  wrong: () => beep(160, 0.3, "sawtooth"),
  badge: () => { beep(523, 0.12); beep(659, 0.12, "sine", 0.1); beep(784, 0.2, "sine", 0.2); },
  finish: () => { beep(523, 0.15); beep(659, 0.15, "sine", 0.12); beep(784, 0.15, "sine", 0.24); beep(1046, 0.3, "sine", 0.36); },
  timeout: () => beep(220, 0.35, "square"),
  hint: () => beep(880, 0.1),
};

// Бейджи и тосты
let toastTimer = null;
function awardBadge(id) {
  if (state.badges.has(id)) return;
  state.badges.add(id);
  const b = BADGES[id];
  els.toastEmoji.textContent = b.emoji;
  els.toastTitle.textContent = "Новый бейдж: " + b.name;
  els.toastText.textContent = b.desc;
  els.toast.classList.remove("hidden");
  sfx.badge();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2600);
}

// Миссии
function renderMissions(target) {
  target.innerHTML = "";
  MISSIONS.forEach((m) => {
    const done = m.check(state);
    const li = document.createElement("li");
    li.innerHTML = `<span>${done ? "✅" : "⬜"} ${m.text}</span><span class="${done ? "mission-done" : "mission-todo"}">${done ? "Выполнено" : "В пути"}</span>`;
    target.appendChild(li);
  });
}

// Топ-5 (локально, без личных данных)
function getTop() {
  try { return JSON.parse(localStorage.getItem("fd_top") || "[]"); } catch (e) { return []; }
}
function saveTop(entry) {
  const top = getTop();
  top.push(entry);
  top.sort((a, b) => b.score - a.score);
  const sliced = top.slice(0, 5);
  try { localStorage.setItem("fd_top", JSON.stringify(sliced)); } catch (e) {}
  return sliced;
}
function renderTop(listEl, emptyEl) {
  const top = getTop();
  listEl.innerHTML = "";
  top.forEach((e, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${i + 1}. ${e.score} очков</strong> · ${e.correct}/${TOTAL} · ${e.date}`;
    listEl.appendChild(li);
  });
  emptyEl.style.display = top.length ? "none" : "block";
}

// Перемешивание (внутри каждого уровня)
function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function buildOrder() {
  const order = [];
  [1, 2, 3, 4].forEach((lv) => {
    order.push(...shuffled(MESSAGES.filter((m) => m.level === lv)));
  });
  return order;
}

// Таймер
function startTimer(seconds) {
  stopTimer();
  state.timeTotal = seconds; state.timeLeft = seconds;
  updateTimerUI();
  state.timerId = setInterval(() => {
    state.timeLeft -= 0.2;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimerUI();
      stopTimer();
      answer(null); // время вышло = ошибка
      return;
    }
    updateTimerUI();
  }, 200);
}
function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }
function updateTimerUI() {
  const pct = state.timeTotal ? Math.max(0, (state.timeLeft / state.timeTotal) * 100) : 0;
  els.timerFill.style.width = pct + "%";
  els.timerFill.classList.toggle("danger", pct <= 30);
  els.timerText.textContent = "⏱ " + Math.ceil(state.timeLeft) + " сек";
}

// Игровой цикл
function startGame() {
  Object.assign(state, {
    idx: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, answered: 0,
    mistakes: [], locked: false, hadMistake: false, phishingCaught: 0, hintUsed: false, stars: 0,
  });
  state.badges = new Set();
  state.order = buildOrder();
  state.phishingTotal = state.order.filter((m) => m.isPhishing).length;
  showScreen("game");
  showQuestion();
}

function showQuestion() {
  const m = state.order[state.idx];
  state.locked = false;
  state.hintUsed = false;
  els.avatar.textContent = m.avatar;
  els.sender.textContent = m.sender;
  els.channel.textContent = m.channel;
  els.level.textContent = "Ур. " + m.level;
  els.text.textContent = m.text;
  els.msgHint.classList.add("hidden");
  els.msgHint.textContent = "";
  els.btnHint.disabled = false;
  els.btnHint.textContent = "💡 Подсказка (−30 очков)";
  els.card.classList.remove("pop"); void els.card.offsetWidth; els.card.classList.add("pop");
  els.btnPhishing.disabled = false; els.btnReal.disabled = false;
  updateHUD();
  startTimer(LEVEL_TIME[m.level]);
}

function updateHUD() {
  const m = state.order[state.idx];
  els.hudScore.textContent = state.score;
  els.hudStreak.textContent = "🔥 " + state.streak;
  els.hudLevel.textContent = m.level;
  els.hudCount.textContent = (state.idx + 1) + "/" + TOTAL;
  const pct = Math.round((state.answered / TOTAL) * 100);
  els.progressFill.style.width = pct + "%";
  els.progressText.textContent = "Прогресс: " + pct + "% · Уровень " + m.level + " из 4";
}

function useHint() {
  if (state.locked || state.hintUsed) return;
  state.hintUsed = true;
  state.score = Math.max(0, state.score - 30);
  const m = state.order[state.idx];
  els.msgHint.textContent = "💡 Подсказка: обрати внимание — " + m.flags[0].toLowerCase() + ".";
  els.msgHint.classList.remove("hidden");
  els.btnHint.disabled = true;
  els.btnHint.textContent = "💡 Подсказка использована";
  updateHUD();
  sfx.hint();
}

function answer(choice) {
  if (state.locked) return;
  state.locked = true;
  stopTimer();
  els.btnPhishing.disabled = true; els.btnReal.disabled = true;
  els.btnHint.disabled = true;
  const m = state.order[state.idx];
  const timeUsed = state.timeTotal - state.timeLeft;
  const isTimeout = choice === null;
  const ok = !isTimeout && choice === m.isPhishing;

  state.answered++;
  let gained = 0;
  if (ok) {
    state.correct++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const speedBonus = Math.max(0, Math.round((state.timeLeft / state.timeTotal) * 50));
    const streakBonus = state.streak * 10;
    gained = 100 + speedBonus + streakBonus;
    state.score += gained;
    if (m.isPhishing) state.phishingCaught++;
    if (state.hadMistake && state.streak === 1) awardBadge("comeback");
    if (state.streak >= 3) awardBadge("streak3");
    if (state.streak >= 5) awardBadge("streak5");
    if (timeUsed < 3) awardBadge("fast");
    sfx.correct();
  } else {
    state.streak = 0;
    state.hadMistake = true;
    state.mistakes.push({ ...m, userChoice: choice, timeout: isTimeout });
    isTimeout ? sfx.timeout() : sfx.wrong();
  }
  updateHUD();
  showFeedback(m, ok, gained, isTimeout);
}

function showFeedback(m, ok, gained, isTimeout) {
  els.sheet.classList.remove("correct", "wrong", "shake");
  void els.sheet.offsetWidth;
  els.sheet.classList.add(ok ? "correct" : "wrong");
  if (!ok) els.sheet.classList.add("shake");
  els.fbIcon.textContent = ok ? "🎉" : "🚨";
  els.fbTitle.textContent = isTimeout ? "Время вышло!" : ok ? "Правильно!" : "Не совсем…";
  els.fbScore.textContent = ok ? `+${gained} очков` : "0 очков · серия сгорела";
  els.fbScore.style.color = ok ? "var(--green-dark)" : "var(--red-dark)";
  els.fbText.textContent = m.explain;
  els.fbFlags.innerHTML = "";
  m.flags.forEach((f) => {
    const s = document.createElement("span");
    s.textContent = (m.isPhishing ? "🚩 " : "✅ ") + f;
    if (!m.isPhishing) s.classList.add("ok");
    els.fbFlags.appendChild(s);
  });
  els.btnNext.textContent = state.idx + 1 >= TOTAL ? "К результату 🏆" : "Дальше →";
  els.overlay.classList.remove("hidden");
}

function next() {
  els.overlay.classList.add("hidden");
  sfx.click();
  state.idx++;
  if (state.idx >= TOTAL) finish();
  else showQuestion();
}

function finish() {
  awardBadge("first");
  if (state.correct >= 20) awardBadge("detective");
  if (state.correct >= 22) awardBadge("pro");
  if (state.correct === TOTAL) awardBadge("perfect");
  if (state.phishingCaught === state.phishingTotal) awardBadge("careful");

  const acc = Math.round((state.correct / TOTAL) * 100);
  state.stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 50 ? 1 : 0;
  const isRecord = state.score > best;
  if (isRecord) { best = state.score; try { localStorage.setItem("fd_best", String(best)); } catch (e) {} }
  saveTop({ score: state.score, correct: state.correct, date: new Date().toLocaleDateString("ru-RU") });

  let trophy, title, verdict;
  if (state.correct === TOTAL) { trophy = "🏆"; title = "Фишинг-детектив!"; verdict = "Идеально: 24/24. Ты не попался ни на одну уловку!"; }
  else if (state.correct >= 20) { trophy = "🥇"; title = "Отличный детектив!"; verdict = "Почти без ошибок. Ещё чуть-чуть — и будет идеально."; }
  else if (state.correct >= 14) { trophy = "🥈"; title = "Хороший результат"; verdict = "База есть. Разбери ошибки — и станешь детективом."; }
  else { trophy = "🔍"; title = "Тренировка продолжается"; verdict = "Мошенники хитрые! Посмотри разбор и сыграй ещё раз."; }

  $("final-trophy").textContent = trophy;
  $("final-stars").textContent = "⭐".repeat(state.stars) + "☆".repeat(3 - state.stars);
  $("final-title").textContent = title;
  $("final-verdict").textContent = verdict + (isRecord ? " Новый рекорд!" : "");
  $("st-score").textContent = state.score;
  $("st-correct").textContent = state.correct + "/" + TOTAL;
  $("st-acc").textContent = acc + "%";
  $("st-streak").textContent = state.bestStreak;
  $("st-badges").textContent = state.badges.size;
  $("st-best").textContent = best;

  const row = $("badges-row"); row.innerHTML = "";
  state.badges.forEach((id) => {
    const b = BADGES[id];
    const d = document.createElement("div");
    d.className = "badge";
    d.innerHTML = `<span class="b-emoji">${b.emoji}</span><span class="b-name">${b.name}</span><span class="b-desc">${b.desc}</span>`;
    row.appendChild(d);
  });
  $("badges-empty").style.display = state.badges.size ? "none" : "block";
  renderMissions($("mission-list-final"));
  renderTop($("top-list-final"), $("top-empty-final"));
  showScreen("final");
  sfx.finish();
}

// Разбор ошибок
function showReview() {
  const list = $("review-list"); list.innerHTML = "";
  if (!state.mistakes.length) {
    list.innerHTML = "<p>🎉 Ошибок нет! Ты разобрал все сообщения правильно.</p>";
  } else {
    state.mistakes.forEach((m, i) => {
      const d = document.createElement("div");
      d.className = "review-item";
      const truth = m.isPhishing ? "🚩 Это был фишинг" : "✅ Это было настоящее";
      const your = m.timeout ? "⏱ Ты не успел ответить" : m.userChoice ? "Ты сказал: 🚩 Фишинг" : "Ты сказал: ✅ Настоящее";
      d.innerHTML = `<h3>${i + 1}. ${m.avatar} ${m.sender} <small class="muted">${m.channel}</small></h3>
        <p>«${m.text}»</p>
        <p class="verdict bad">${truth}</p>
        <p class="verdict">${your}</p>
        <p>${m.explain}</p>`;
      list.appendChild(d);
    });
  }
  showScreen("review");
}

// Поделиться
async function share() {
  const stars = "⭐".repeat(state.stars) + "☆".repeat(3 - state.stars);
  const text = `🛡️ Я прошёл «Фишинг-детектив»: ${state.correct}/${TOTAL} правильно, ${state.score} очков, ${stars} ${state.badges.size} бейджей. А ты отличишь фишинг от настоящего?`;
  try {
    if (navigator.share) { await navigator.share({ title: "Фишинг-детектив", text }); return; }
    throw new Error("no share");
  } catch (e) {
    try { await navigator.clipboard.writeText(text); alert("Результат скопирован! Вставь его в мессенджер."); }
    catch (e2) { alert(text); }
  }
}

// События
$("btn-start").addEventListener("click", () => { sfx.click(); startGame(); });
$("btn-again").addEventListener("click", () => { sfx.click(); startGame(); });
$("btn-home").addEventListener("click", () => { sfx.click(); showScreen("start"); renderStart(); });
$("btn-review").addEventListener("click", () => { sfx.click(); showReview(); });
$("btn-review-back").addEventListener("click", () => { sfx.click(); showScreen("final"); });
$("btn-share").addEventListener("click", share);
$("btn-next").addEventListener("click", next);
els.btnPhishing.addEventListener("click", () => answer(true));
els.btnReal.addEventListener("click", () => answer(false));
els.btnHint.addEventListener("click", useHint);
$("btn-mute").addEventListener("click", () => {
  state.muted = !state.muted;
  try { localStorage.setItem("fd_muted", state.muted ? "1" : "0"); } catch (e) {}
  $("btn-mute").textContent = state.muted ? "🔇" : "🔊";
  if (!state.muted) sfx.click();
});
document.addEventListener("keydown", (e) => {
  if (els.game.classList.contains("hidden")) return;
  if (!els.overlay.classList.contains("hidden")) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); }
    return;
  }
  if (e.key.toLowerCase() === "f" || e.key.toLowerCase() === "а") answer(true);
  if (e.key.toLowerCase() === "r" || e.key.toLowerCase() === "к") answer(false);
});

// Старт
function renderStart() {
  renderMissions($("mission-list-start"));
  renderTop($("top-list-start"), $("top-empty-start"));
  els.bestLine.textContent = best > 0 ? `🏆 Твой рекорд: ${best} очков` : "🏆 Рекорда пока нет — стань первым!";
  $("btn-mute").textContent = state.muted ? "🔇" : "🔊";
}
renderStart();
