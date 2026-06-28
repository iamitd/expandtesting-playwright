# Автотесты — practice.expandtesting.com

UI-автотесты учебной песочницы [practice.expandtesting.com](https://practice.expandtesting.com)
на **Playwright + TypeScript** с паттерном **Page Object Model**.

## Установка

Требуется Node.js 18+.

```bash
npm install
npx playwright install
```

## Запуск

```bash
node run     # меню (или npm start)
npm test     # все тесты headless, без меню
```

Меню — навигация цифрами, `0` — назад:

- `1` — все тесты
- `2` — конкретный тест (раздел → тест)
- `3` — Playwright UI
- `4` — настройки (браузер / задержка / видимый браузер)

После прогона предлагает открыть HTML-отчёт.

## Настройки — [`settings.ts`](settings.ts)

| Параметр | Значения |
|---|---|
| `delay` | мс между действиями (`0` — обычная скорость) |
| `browser` | `chromium` \| `firefox` \| `webkit` \| `all` |
| `headed` | `true` — видимый браузер, `false` — headless |

Меняются прямо в файле или через меню (`4. Настройки`).

## Структура

```
settings.ts            настройки прогона
playwright.config.ts   конфиг раннера
run.js                 консольное меню запуска
pages/                 Page Object Model
tests/                 спецификации (6 файлов)
test-data/             тест-данные
```

## Покрытие (26 тестов)

| Страница | Сценарии |
|---|---|
| /login | вход; неверный логин; неверный пароль; пустые поля |
| /inputs | заполнение полей; вывод в Output; очистка |
| /forgot-password | валидация email (5 кейсов) |
| /checkboxes | активация; деактивация; переключение; сброс после reload |
| /key-presses | Escape, Control, Enter, Backspace, Tab, Shift, Alt |
| /autocomplete | поиск «Canada» и выбор из списка |

Тесты вне исходного ТЗ помечены `[вне ТЗ]` в названии.
