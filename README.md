# Keepsake: лендінг на Vite + Pug + SCSS

Лабораторна робота №9. Міграція лендінгу Keepsake (lab-07) на сучасний збирач.

Демо: https://yakubinaoleg.github.io/landing-keepsake-vite/

## Вимоги

- Node.js 22 або новіший
- npm

## Команди

```bash
npm install
npm run dev
npm run build
npm run preview
npm run format
npm run lint
npm run images
```

| Команда           | Що робить                                        |
| ----------------- | ------------------------------------------------ |
| `npm install`     | ставить залежності і підключає husky             |
| `npm run dev`     | dev-сервер Vite з гарячим перезавантаженням      |
| `npm run build`   | збирає проєкт у `dist`                           |
| `npm run preview` | локально відкриває зібраний `dist`               |
| `npm run format`  | форматує код через Prettier                      |
| `npm run lint`    | перевіряє Prettier і Stylelint                   |
| `npm run images`  | генерує AVIF, WebP і JPEG з `images-src` (sharp) |

## Структура проєкту

```
images-src/          оригінали зображень
scripts/images.mjs   генерація адаптивних зображень
src/
  assets/images/     згенеровані зображення
  components/        header, footer, to-top, testimonial
    sections/        hero, works, cta, services, stats, clients, journal
  data/              дані сторінки (масиви об'єктів)
  includes/          meta, fonts, svg-спрайт
  layouts/main.pug   базовий шаблон
  mixins/            icon, btn, section-head, picture, work-card, socials
  pages/index.pug    сторінка
  styles/
    abstracts/       токени, функції, міксини
    base/            reset, root, typography, helpers
    layout/          container, section, header, footer
    components/      по одному файлу на компонент
    main.scss        точка входу
```

## Архітектура Pug

- `layouts/main.pug` містить каркас сторінки, а `pages/index.pug` розширює його через `extends` і заповнює блоки.
- Секції лежать в `components/sections` і підключаються через `include`.
- Дані (меню, роботи, послуги, статистика, журнал) винесені в `src/data` і виводяться циклами `each`.
- Повторювані шматки розмітки зроблені міксинами: `icon`, `btn`, `section-head`, `picture`, `work-card`, `socials`.
- Іконки зібрані в один SVG-спрайт і підключаються через `<use>`.

## Архітектура SCSS

- Модулі підключаються через `@use` і `@forward`, без `@import`.
- Токени (кольори, відступи, брейкпоінти) лежать у map і через `@each` перетворюються на CSS custom properties.
- Адаптивність mobile first: міксин `mq` працює через `min-width`.
- Функція `rem()` переводить пікселі в `rem`.
- Іменування за BEM, вкладеність не глибша за 3 рівні, без id-селекторів і без `!important`.
- Фільтр робіт працює без JavaScript: приховані radio, селектор `:checked` і атрибутні селектори, які генеруються через `@each`.
- Мобільне меню працює через `popover`.

## Інструменти

| Інструмент             | Навіщо                                     |
| ---------------------- | ------------------------------------------ |
| Vite + vituum          | збирач і dev-сервер, збирання Pug-сторінок |
| Pug                    | шаблони                                    |
| Sass (SCSS)            | препроцесор стилів                         |
| PostCSS + Autoprefixer | вендорні префікси за Browserslist          |
| sharp                  | AVIF, WebP, JPEG різних розмірів           |
| Prettier               | форматування, у тому числі Pug             |
| Stylelint              | перевірка SCSS і BEM-іменування            |
| husky + lint-staged    | перевірка staged-файлів перед комітом      |
| GitHub Actions         | автоматичний деплой на GitHub Pages        |

Коміти пишуться за Conventional Commits.

## Browserslist

Файл `.browserslistrc`: останні 2 версії Chrome, Firefox, Edge, Safari та iOS Safari.

## Результати оптимізації

### CSS

| Показник      | lab-07                       | lab-09     |
| ------------- | ---------------------------- | ---------- |
| Файлів        | 2 (`style.css`, `reset.css`) | 1          |
| Розмір        | 24769 байт                   | 22544 байт |
| Розмір з gzip | немає даних                  | 4561 байт  |

Стилі зменшилися приблизно на 9 %, а запитів до CSS стало на один менше.

### Зображення

Усього 13 оригіналів (9 робіт і 4 для журналу), для кожного згенеровано 2 розміри в 3 форматах, разом 78 файлів.

| Набір                           | Розмір, байт |
| ------------------------------- | ------------ |
| Оригінали (webp)                | 32730        |
| Усі згенеровані AVIF            | 41960        |
| Усі згенеровані WebP            | 45692        |
| Усі згенеровані JPEG (запасний) | 103180       |

Суми включають по два розміри кожного зображення, а браузер завантажує лише один файл одного формату. Приклад для `work-1`:

| Файл                   | Розмір, байт | Різниця  |
| ---------------------- | ------------ | -------- |
| оригінал `work-1.webp` | 3108         | -        |
| `work-1-714.avif`      | 2716         | -12,6 %  |
| `work-1-714.webp`      | 2916         | -6,2 %   |
| `work-1-714.jpg`       | 6011         | запасний |

Оригінали вже були стиснутими webp, тому головний виграш не в самому стисненні. На вузьких екранах завантажується менший розмір, а браузер сам вибирає AVIF, WebP або JPEG залежно від підтримки.

## Деплой

Workflow `.github/workflows/deploy.yml` запускається при пуші в `main`, збирає проєкт і публікує `dist` на GitHub Pages. У `vite.config.js` задано `base: '/landing-keepsake-vite/'`.
