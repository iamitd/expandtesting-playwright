// Консольное меню запуска тестов: node run (или npm start). Навигация цифрами, 0 — назад.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Разделы и тесты: [название для меню, подстрока для -g].
const groups = [
  {
    title: 'Login',
    file: 'login.spec.ts',
    tests: [
      ['Позитив: успешный вход с валидными данными', 'успешный вход'],
      ['Негатив: невалидный логин + валидный пароль', 'невалидный логин'],
      ['Негатив: валидный логин + невалидный пароль', 'невалидный пароль'],
      ['Негатив: пустые поля', 'пустые поля'],
    ],
  },
  {
    title: 'Inputs',
    file: 'inputs.spec.ts',
    tests: [
      ['Заполнение всех полей различными типами данных', 'Заполнение всех полей'],
      ['Отображение введённых данных в блоке Output', 'блоке Output'],
      ['Очистка всех полей после заполнения', 'Очистка всех полей'],
    ],
  },
  {
    title: 'Forgot Password',
    file: 'forgot-password.spec.ts',
    tests: [
      ['Валидный email проходит валидацию', 'Валидный email проходит'],
      ['Email без символа @ не проходит валидацию', 'без символа'],
      ['Email без доменной части не проходит валидацию', 'без доменной части'],
      ['Пустое поле не проходит валидацию (required)', 'Пустое поле'],
      ['Email с пробелом не проходит валидацию', 'с пробелом'],
    ],
  },
  {
    title: 'Checkboxes',
    file: 'checkboxes.spec.ts',
    tests: [
      ['Дефолтное состояние: первый снят, второй отмечен [вне ТЗ]', 'Дефолтное состояние'],
      ['Активация: выбор снятого чекбокса', 'выбор снятого чекбокса'],
      ['Деактивация: снятие выбора с отмеченного чекбокса', 'Деактивация'],
      ['Переключение состояния нескольких чекбоксов', 'Переключение состояния'],
      ['Состояние НЕ сохраняется после перезагрузки страницы', 'после перезагрузки'],
    ],
  },
  {
    title: 'Key Presses',
    file: 'key-presses.spec.ts',
    tests: [
      ['Нажатие клавиши Escape', 'клавиши Escape'],
      ['Нажатие клавиши Control', 'клавиши Control'],
      ['Нажатие клавиши Enter', 'клавиши Enter'],
      ['Нажатие клавиши Backspace', 'клавиши Backspace'],
      ['Нажатие клавиши Tab', 'клавиши Tab'],
      ['Нажатие клавиши Shift', 'клавиши Shift'],
      ['Нажатие клавиши Alt', 'клавиши Alt'],
    ],
  },
  {
    title: 'Autocomplete',
    file: 'autocomplete.spec.ts',
    tests: [
      ['Поиск "Canada" и выбор варианта из выпадающего списка', 'выбор варианта из выпадающего'],
      ['Подтверждение выбора кнопкой Submit [вне ТЗ]', 'Подтверждение выбора'],
    ],
  },
];

const BROWSERS = ['chromium', 'firefox', 'webkit', 'all'];
const SETTINGS_FILE = path.join(__dirname, 'settings.ts');
let reportServer = null;

// --- settings.ts ---

function readSettings() {
  let text = '';
  try {
    text = fs.readFileSync(SETTINGS_FILE, 'utf8');
  } catch (e) {
    return { delay: 0, browser: 'chromium', headed: false };
  }
  const d = text.match(/export const delay\s*=\s*(\d+)/);
  const b = text.match(/export const browser\s*=\s*['"]([^'"]+)['"]/);
  const h = text.match(/export const headed\s*=\s*(true|false)/);
  return {
    delay: d ? Number(d[1]) : 0,
    browser: b ? b[1] : 'chromium',
    headed: h ? h[1] === 'true' : false,
  };
}

function writeSetting(key, value) {
  let text = fs.readFileSync(SETTINGS_FILE, 'utf8');
  if (key === 'delay') {
    text = text.replace(/(export const delay\s*=\s*)\d+/, `$1${value}`);
  } else if (key === 'browser') {
    text = text.replace(/(export const browser\s*=\s*['"])[^'"]*(['"])/, `$1${value}$2`);
  } else if (key === 'headed') {
    text = text.replace(/(export const headed\s*=\s*)(?:true|false)/, `$1${value}`);
  }
  fs.writeFileSync(SETTINGS_FILE, text);
}

// --- Запуск Playwright ---

function findCli() {
  const candidates = [
    path.join(__dirname, 'node_modules', 'playwright', 'cli.js'),
    path.join(__dirname, 'node_modules', '@playwright', 'test', 'cli.js'),
  ];
  const cli = candidates.find((p) => fs.existsSync(p));
  if (!cli) {
    console.error('\n  Не найден Playwright CLI. Выполни: npm install\n');
    process.exit(1);
  }
  return cli;
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('SIGINT', () => {
  stopReportServer();
  rl.close();
  process.exit(0);
});

// Очередь ввода: не теряем строки между вопросами (и при запуске через пайп).
const lineQueue = [];
const waiters = [];
let stdinClosed = false;
rl.on('line', (line) => {
  const v = line.trim();
  if (waiters.length) waiters.shift()(v);
  else lineQueue.push(v);
});
rl.on('close', () => {
  stdinClosed = true;
  while (waiters.length) waiters.shift()('0');
});

function ask(prompt) {
  process.stdout.write(prompt);
  return new Promise((resolve) => {
    if (lineQueue.length) resolve(lineQueue.shift());
    else if (stdinClosed) resolve('0');
    else waiters.push(resolve);
  });
}

function runPlaywright(args) {
  return new Promise((resolve) => {
    rl.pause();
    const child = spawn(process.execPath, [findCli(), ...args], { stdio: 'inherit', cwd: __dirname });
    const done = () => {
      rl.resume();
      resolve();
    };
    child.on('close', done);
    child.on('error', done);
  });
}

const invalid = () => ask('  Не понял ввод. Нажми Enter и попробуй снова…');

function header(s) {
  console.clear();
  console.log('==================================================');
  console.log('  Автотесты · practice.expandtesting.com');
  console.log(`  Браузер: ${s.browser} · задержка ${s.delay}мс · видимый: ${s.headed ? 'вкл' : 'выкл'}`);
  console.log('==================================================');
  console.log('');
}

function stopReportServer() {
  if (reportServer && !reportServer.killed) {
    try {
      reportServer.kill();
    } catch (e) {}
  }
  reportServer = null;
}

function openReport() {
  stopReportServer();
  reportServer = spawn(
    process.execPath,
    [findCli(), 'show-report', '--host', '127.0.0.1', '--port', '9323'],
    { stdio: 'ignore', cwd: __dirname },
  );
  reportServer.unref();
}

async function afterRun() {
  const c = await ask('\n  Посмотреть отчёт? (1 — да, 0 — нет): ');
  if (c !== '1') return;
  openReport();
  await ask(
    '\n  Отчёт открыт: http://127.0.0.1:9323' +
      '\n  Если вкладка не открылась — открой этот адрес вручную (именно 127.0.0.1).' +
      '\n  Enter — вернуться в меню…',
  );
}

// --- Экраны ---

async function mainMenu() {
  while (true) {
    header(readSettings());
    console.log('  1. Запустить все тесты');
    console.log('  2. Запустить конкретный тест');
    console.log('  3. Playwright UI');
    console.log('  4. Настройки');
    console.log('');
    console.log('  0. Выход');
    console.log('');
    const c = await ask('  Выбери пункт: ');
    if (c === '0') return;
    else if (c === '1') { await runPlaywright(['test']); await afterRun(); }
    else if (c === '2') await sectionsMenu();
    else if (c === '3') await runPlaywright(['test', '--ui', '--ui-host=127.0.0.1']);
    else if (c === '4') await settingsMenu();
    else await invalid();
  }
}

async function sectionsMenu() {
  while (true) {
    header(readSettings());
    console.log('  Выбери раздел');
    console.log('');
    groups.forEach((g, i) => console.log(`  ${i + 1}. ${g.title}`));
    console.log('');
    console.log('  0. Назад');
    console.log('');
    const c = await ask('  Выбери раздел: ');
    if (c === '0') return;
    const idx = Number(c) - 1;
    if (Number.isInteger(idx) && groups[idx]) await testsMenu(groups[idx]);
    else await invalid();
  }
}

async function testsMenu(group) {
  while (true) {
    header(readSettings());
    console.log(`  ${group.title}`);
    console.log('');
    group.tests.forEach((t, i) => console.log(`  ${i + 1}. ${t[0]}`));
    console.log('');
    console.log('  0. Назад');
    console.log('');
    const c = await ask('  Выбери тест: ');
    if (c === '0') return;
    const idx = Number(c) - 1;
    if (Number.isInteger(idx) && group.tests[idx]) {
      await runPlaywright(['test', group.file, '-g', group.tests[idx][1]]);
      await afterRun();
    } else await invalid();
  }
}

async function settingsMenu() {
  while (true) {
    const s = readSettings();
    header(s);
    console.log('  Настройки');
    console.log('');
    console.log(`  1. Браузер: ${s.browser}`);
    console.log(`  2. Задержка: ${s.delay} мс`);
    console.log(`  3. Видимый браузер: ${s.headed ? 'вкл' : 'выкл'}`);
    console.log('');
    console.log('  0. Назад');
    console.log('');
    const c = await ask('  Выбери пункт: ');
    if (c === '0') return;
    else if (c === '1') await chooseBrowser();
    else if (c === '2') await changeDelay();
    else if (c === '3') writeSetting('headed', String(!s.headed));
    else await invalid();
  }
}

async function chooseBrowser() {
  while (true) {
    const s = readSettings();
    header(s);
    console.log(`  Браузер  (сейчас: ${s.browser})`);
    console.log('');
    console.log('  1. chromium');
    console.log('  2. firefox');
    console.log('  3. webkit');
    console.log('  4. all   (прогнать во всех трёх)');
    console.log('');
    console.log('  0. Назад');
    console.log('');
    const c = await ask('  Выбери браузер: ');
    if (c === '0') return;
    const idx = Number(c) - 1;
    if (BROWSERS[idx]) {
      writeSetting('browser', BROWSERS[idx]);
      return;
    }
    await invalid();
  }
}

async function changeDelay() {
  const s = readSettings();
  header(s);
  console.log('  Задержка между действиями, мс');
  console.log('  (0 — обычная скорость, 300–1000 — видно на глаз)');
  console.log('');
  console.log(`  Сейчас: ${s.delay}`);
  console.log('');
  const c = await ask('  Введи число и Enter (пустая строка — отмена): ');
  if (c === '') return;
  const n = Number(c);
  if (Number.isInteger(n) && n >= 0) writeSetting('delay', String(n));
  else await invalid();
}

// --- Старт ---

(async () => {
  await mainMenu();
  stopReportServer();
  rl.close();
  console.log('\n  Пока!\n');
})();
