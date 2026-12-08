# 🌲 KEPYCH ECO ZRUB — Web Application & Architecture Design System

[![React 18](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Netlify Status](https://img.shields.io/badge/Netlify-Live_Demo-00C7B7?logo=netlify&logoColor=white)](https://kepych-eco-zrub.netlify.app/)

Спеціалізована інтерактивна веб-платформа та супутня інженерна екосистема виробника дерев'яних конструкцій, альтанок, садових гойдалок та споруд із дикого зрубу кругляка **«KEPYCH ECO ZRUB»** (Закарпаття, Україна).

🌐 **Діючий демонстраційний стенд проєкту:** [https://kepych-eco-zrub.netlify.app/](https://kepych-eco-zrub.netlify.app/)

---

## 📌 Огляд проєкту та інженерні цілі

Головна мета розроблюваного застосунку на базі бібліотеки React — трансформувати традиційний статичний інформаційний сайт-візитку на динамічний інтерактивний веб-сервіс самообслуговування з миттєвим розрахунком вартості споруд у реальному часі та прозорим відстеженням етапів виготовлення.

### Ключові функціональні модулі:

- 🚀 **Single Page Application (SPA):** Миттєвий відгук (<50 мс) на базі React 18, Vite 5 та Virtual DOM без повторних перезавантажень сторінок.
- ⚙️ **Бізнес-логіка та Dynamic Pricing Engine (`src/services/pricingEngine.js`):** Покроковий інженерний калькулятор із розрахунком об’єму деревини ($м^3$), вибором габаритів, породи дерева, типу покрівлі, додаткових опцій під ключ, гарантованої знижки -5% на монтаж, авансу 50% та автоматичною генерацією договору підряду.
- 🪝 **Користувацькі хуки + Axios + TanStack Query (`src/hooks/`, `src/api/`):**
  - `useFetch` та `usePost` — універсальні хуки для GET/POST запитів з `AbortController`, обробкою станів завантаження та помилок;
  - `useAuth` — авторизація замовника (Дія.Підпис SSO, SMS/Telegram OTP з генерацією коду, пароль + JWT-токен через Axios Request/Response Interceptors);
  - `useProducts`, `usePortfolio`, `useOrders`, `useCreateOrder`, `useSendForemanMessage`, `useCameras`, `useConsultation` — хуки на базі `@tanstack/react-query` з кешуванням та інвалідацією;
  - `useFavorites`, `useDebounce` — персистентний список обраних виробів та оптимізація пошуку.
- 🌲 **Реактивний каталог продукції:** Завантаження через `useProducts`, фільтрація за категоріями, пошук із дебаунсингом, сортування за ціною та збереження в обране.
- 📹 **Особистий кабінет замовника (Client Portal):** Захищена панель зі списком замовлень, 6-етапним степером виконання, завантаженням договору, онлайн-камерами (**Live WebCam 1080p**) та чатом із бригадиром (`POST /orders/:id/messages`).
- 💾 **Збереження стану (State Resilience):** Автоматична персистентність сесії, обраних товарів, замовлень та параметрів калькулятора у `LocalStorage` / `SessionStorage`.

---

## 🎨 Дизайн-система (Biophilic Eco Theme)

Інтерфейс спроєктовано в біофільній еко-стилістиці з акцентом на природні текстури карпатського лісу:

| Токен дизайну        | Код кольору | Назва відтінку        | Призначення в UI                                       |
| :------------------- | :---------- | :-------------------- | :----------------------------------------------------- |
| `color-bg-dark`      | `#121E15`   | Dark Forest Slate     | Базовий фон сторінки та модальних вікон                |
| `color-bg-surface`   | `#1A2C1F`   | Deep Evergreen        | Фон карток каталогу, калькулятора та віджетів          |
| `color-accent-wood`  | `#C99B63`   | Carpathian Amber Gold | Акцентні CTA-кнопки, бейджі, логотип                   |
| `color-accent-dark`  | `#B0824B`   | Aged Timber Wood      | Стан наведення курсору (hover), рамки полів            |
| `color-eco-green`    | `#2ECC71`   | Emerald Leaf          | Індикатор успішних кроків, гарантії, статус «В роботі» |
| `color-text-primary` | `#F8FAFC`   | Pure Polar White      | Заголовки H1–H3, ціни, ключові ТТХ                     |

**Типографіка:** Шрифтова пара `Plus Jakarta Sans` (заголовки, кнопки дій) + `Inter` (описи та таблиці характеристик) + `Consolas` (технічні коди замовлень та таймкоди камер).

---

## 📁 Структура репозиторію

```text
KEPYCH.ECO.ZRUB/
├── assets/
│   └── mockups/              # Графічні UI/UX мокапи (Hero, Quiz, Catalog, Portal, Auth)
├── photo/                    # Реальні фотографії готових зрубів, альтанок та цеху
├── src/
│   ├── components/
│   │   ├── Navbar.jsx        # Верхня панель навігації та контакти
│   │   ├── HeroSection.jsx   # Головний презентаційний екран та УТП
│   │   ├── QuizConfigurator.jsx # 3-кроковий квіз-калькулятор (useReducer)
│   │   ├── ProductCatalog.jsx   # Каталог із клієнтською фільтрацією
│   │   ├── ProductModal.jsx     # Детальний технічний паспорт виробу
│   │   ├── ClientPortal.jsx     # Особистий кабінет із live-камерою цеху
│   │   ├── AuthModal.jsx        # Модуль авторизації (Дія.Підпис / OTP / JWT)
│   │   └── Footer.jsx           # Підвал, юридичні реквізити, контакти
│   ├── App.jsx               # Головний кореневий компонент
│   ├── index.css             # Tailwind CSS директиви та стилі
│   └── main.jsx              # Точка монтування React DOM
├── index.html                # Вхідний HTML-документ SPA
├── index_static.html         # Оригінальний автономний лендінг сайту
├── package.json              # Залежності та npm-скрипти
├── vite.config.js            # Конфігурація збирача Vite
└── README.md                 # Документація проєкту
```

---

## 🚀 Встановлення та локальний запуск (Full-Stack: React + Node/Express)

```bash
# 1. Клонування репозиторію
git clone https://github.com/Maxiimilliaan/KEPYCH.ECO.ZRUB.git

# 2. Перехід у каталог проєкту
cd KEPYCH.ECO.ZRUB

# 3. Встановлення залежностей (фронтенд + Express бекенд)
npm install

# 4. Запуск одночасно Node.js/Express API (порт 4000) та React/Vite (порт 3000)
npm run dev:full

# Або окремо:
npm run server   # Node.js / Express REST API (http://localhost:4000/api/v1)
npm run dev      # React SPA з Vite proxy /api -> :4000 (http://localhost:3000)

# 5. Збирання оптимізованого продакшн-білду та перевірка якості
npm run lint
npm run build
npm run test:component  # 15 специфікацій (30/30 юніт/компонент тестів Cypress)
npm run test:coverage   # Cypress Component Tests + Istanbul Code Coverage (HTML + text)
npm run test:e2e
```

### 🔌 Node.js / Express REST API (`server/`)
- `GET /api/v1/health` — перевірка стану сервера
- `GET /api/v1/products`, `GET /api/v1/products/:id` — каталог із фільтрацією та сортуванням
- `GET /api/v1/portfolio` — галерея 30 об'єктів із підрахунком категорій
- `POST /api/v1/auth/register` — реєстрація нового клієнта (`bcryptjs` + HS256 JWT)
- `POST /api/v1/auth/otp/request`, `POST /api/v1/auth/login`, `POST /api/v1/auth/diia`, `GET /api/v1/auth/me` — авторизація та JWT-перевірка сесії
- `GET /api/v1/orders`, `POST /api/v1/orders`, `PATCH /api/v1/orders/:id/stage`, `POST /api/v1/orders/:id/messages` — захищені маршрути кабінету замовника з персистентністю в `server/data/db.json`
- `GET /api/v1/cameras` — телеметрія онлайн-камер цеху (Bearer JWT)
- `POST /api/v1/consultations`, `GET /api/v1/consultations` — заявки на консультацію та 3D-ескіз

---

## 👨‍🎓 Автор проєкту

- **Студент:** Кепич Максим Васильович
- **Навчальний заклад:** ДВНЗ «Ужгородський національний університет»
- **Факультет:** Інформаційних технологій, група ІПЗ – 1 (2-й курс)
- **Академічна пошта:** `maksym.kepych@student.uzhnu.edu.ua`
- **GitHub профіль:** [@Maxiimilliaan](https://github.com/Maxiimilliaan)
- **Рецензент (Reviewer):** `romanbuchuk`
