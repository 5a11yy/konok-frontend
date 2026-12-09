# Konok — frontend

AI подбирает туристу местного гида в Кыргызстане под бюджет или строит маршрут для самостоятельной поездки.
Бэкенд (Spring Boot): https://konok-api.onrender.com · Swagger: https://konok-api.onrender.com/swagger-ui.html

## Стек
Vite + React 19 + TypeScript, Tailwind CSS v4, TanStack Query, React Router, react-leaflet (OpenStreetMap), recharts, sonner.

## Запуск
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # сборка в dist/
```
Адрес API задаётся переменной `VITE_API_URL` (по умолчанию `https://konok-api.onrender.com`).

## Структура
```
src/lib/api.ts         единый клиент API: X-User-Id, таймаут 60 с, ошибки {error} → toast, фолбэк на моки
src/lib/types.ts       типы строго по контракту
src/lib/constants.ts   коды справочников и подписи на текущем языке
src/lib/i18n.tsx       переводы RU / EN / KY: t('ключ'), переключатель в шапке
src/locales/           словари ru.ts (базовый), en.ts, ky.ts
src/lib/queries.ts     хуки данных (TanStack Query)
src/lib/mocks.ts       моки только для эндпоинтов, которых ещё нет (отзывы, статистика)
src/components/        UI-примитивы и доменные компоненты (GuideCard, BookingDialog, TripMap…)
src/pages/             экраны
```

## Экраны
| Путь | Экран | Доступ |
|---|---|---|
| `/` | Главная: запрос, режим «С гидом / Самостоятельно», примеры | все |
| `/login` | Вход по email, демо-кнопки туриста и гида | все |
| `/match?q=` | Результаты AI-подбора + окно брони | все (бронь — турист) |
| `/guides`, `/guides/:id` | Каталог и профиль гида | все |
| `/trip?q=` | Маршрут по дням + карта | все |
| `/trips` | Мои поездки: отмена, отзыв | TOURIST |
| `/cabinet` | Кабинет гида: брони, завершение тура, профиль | GUIDE |
| `/stats` | Дашборд по регионам | все |

## Правила (из контракта)
- Фронт ничего не считает сам: цена, комиссия и выплата приходят с сервера.
- В бронь отправляем только `guideId` (= `Guide.id`, не `userId`), `startDate`, `days`.
- `POST /api/reviews` и `GET /api/stats/regions` пока не задеплоены: клиент автоматически
  использует демо-ответ и честно помечает это в интерфейсе. Как только эндпоинты появятся, работают живые данные.

## Языки
Интерфейс на русском, английском и кыргызском (переключатель в шапке, выбор хранится в localStorage).
Данные с сервера (описания гидов и мест, ошибки API) приходят на русском. AI отвечает на языке запроса.
Новый текст добавляем ключом в `src/locales/ru.ts`, TypeScript потребует перевод в `en.ts` и `ky.ts`.

## Шрифты
`public/fonts/`: Konok Display (Unbounded) и Konok Text (Manrope) с дорисованными кыргызскими Ң ң Ү ү Ө ө.
В оригиналах этих букв нет. Шрифты собраны скриптом `scripts/fonts/patch_fonts.py`, лицензия OFL 1.1 (`public/fonts/OFL.txt`).

## Деплой
Vercel или Netlify: импортировать репозиторий, фреймворк Vite, команда `npm run build`, папка `dist`.
SPA-роутинг настроен (`vercel.json`, `public/_redirects`).
