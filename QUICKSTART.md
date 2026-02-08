# 🚀 BOX - Быстрый старт (15 минут)

## Что это?
Веб-приложение для голосового чата союза BOX-387. Открывается в браузере, работает как обычное приложение.

## ⚡ За 3 шага к работающему чату

### 1️⃣ Firebase (7 минут)

**A) Создайте проект:**
- https://console.firebase.google.com/
- "Добавить проект" → "BOX Voice Chat"

**B) Включите Authentication:**
- Build → Authentication → Get Started
- Email/Password → Включить

**C) Создайте Database:**
- Build → Realtime Database → Create
- Test mode → Create

**D) Получите конфиг:**
- Настройки проекта (⚙️) → Web app (</>) → Скопируйте firebaseConfig
- Вставьте в `js/firebase-config.js`

---

### 2️⃣ Agora (3 минуты)

**A) Зарегистрируйтесь:**
- https://www.agora.io/ → Sign Up

**B) Создайте проект:**
- Console → Create → "BOX Voice Chat"

**C) Скопируйте App ID:**
- Вставьте в `js/agora-service.js`

---

### 3️⃣ Деплой на Netlify (5 минут)

**Самый простой способ:**

1. Откройте https://app.netlify.com/drop
2. Перетащите папку `box-web-app` в окно
3. Получите ссылку → Готово!

**ИЛИ через Firebase Hosting:**

```bash
npm install -g firebase-tools
firebase login
cd box-web-app
firebase init hosting
firebase deploy
```

---

## 🎉 Готово!

Отправьте ссылку игрокам:

```
🎮 Голосовой чат BOX: https://ваша-ссылка.netlify.app

1. Открой на телефоне
2. Зарегистрируйся
3. Выбери канал
4. Говори!
```

---

## 📱 Установка как приложение

**Android Chrome:**
- Меню → "Добавить на главный экран"

**iPhone Safari:**
- Поделиться → "На экран Домой"

---

## ❓ Проблемы?

**Не работает голос:**
- Разрешите микрофон в браузере
- Проверьте App ID в `agora-service.js`

**Не регистрируются:**
- Проверьте firebaseConfig в `firebase-config.js`
- Включите Email/Password в Firebase

---

## 📊 Бесплатные лимиты

- Firebase: 100 одновременных подключений
- Agora: 10,000 минут голоса/месяц
- Хватит для союза BOX-387!

---

**Подробная инструкция в README.md**
