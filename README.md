# BOX - Веб-версия голосового чата

Готовое веб-приложение для голосового общения игроков союза BOX-387.

## 🚀 Быстрый старт за 15 минут

### Шаг 1: Настройка Firebase (5 минут)

#### 1.1 Создайте проект Firebase

1. Откройте https://console.firebase.google.com/
2. Нажмите **"Добавить проект"** (Add project)
3. Название: `BOX Voice Chat`
4. Отключите Google Analytics (не нужен)
5. Создайте проект

#### 1.2 Включите Authentication

1. В меню слева: **Build** → **Authentication**
2. Нажмите **"Get started"**
3. Выберите **Email/Password**
4. Включите **Email/Password** (первый переключатель)
5. Сохраните

#### 1.3 Создайте Realtime Database

1. В меню слева: **Build** → **Realtime Database**
2. Нажмите **"Create Database"**
3. Выберите регион (например, europe-west1)
4. Начните в **тестовом режиме** (test mode)
5. Создайте

**Настройте правила безопасности:**

В разделе "Rules" замените содержимое на:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

Нажмите **"Publish"**

#### 1.4 Получите конфигурацию

1. В меню слева: **⚙️ (шестерёнка)** → **Project settings**
2. Прокрутите вниз до **"Your apps"**
3. Нажмите **</> Web**
4. Название: `BOX Web App`
5. Скопируйте `firebaseConfig`

**Откройте файл `js/firebase-config.js` и вставьте ваши данные:**

```javascript
const firebaseConfig = {
    apiKey: "ВАШ_API_KEY",
    authDomain: "ВАШ_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://ВАШ_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "ВАШ_PROJECT_ID",
    storageBucket: "ВАШ_PROJECT_ID.appspot.com",
    messagingSenderId: "ВАШ_MESSAGING_ID",
    appId: "ВАШ_APP_ID"
};
```

---

### Шаг 2: Настройка Agora (5 минут)

#### 2.1 Создайте аккаунт Agora

1. Откройте https://www.agora.io/
2. Нажмите **Sign Up** (регистрация)
3. Подтвердите email

#### 2.2 Создайте проект

1. Войдите в консоль: https://console.agora.io/
2. В меню слева: **Project Management**
3. Нажмите **Create**
4. Название: `BOX Voice Chat`
5. Use case: **Social Communication**
6. Нажмите **Submit**

#### 2.3 Получите App ID

1. Найдите ваш проект в списке
2. Скопируйте **App ID** (длинная строка)

**Откройте файл `js/agora-service.js` и вставьте:**

```javascript
const AGORA_APP_ID = 'ВАШ_AGORA_APP_ID';
```

---

### Шаг 3: Развёртывание на Firebase Hosting (5 минут)

#### 3.1 Установите Firebase CLI

Откройте командную строку (PowerShell):

```powershell
npm install -g firebase-tools
```

#### 3.2 Авторизуйтесь

```powershell
firebase login
```

Откроется браузер для входа в Google аккаунт.

#### 3.3 Инициализируйте проект

В папке с приложением:

```powershell
cd путь\к\box-web-app
firebase init hosting
```

Ответьте на вопросы:
- **Use existing project**: Да
- **Select project**: Выберите ваш BOX Voice Chat
- **Public directory**: `.` (точка - текущая папка)
- **Configure as single-page app**: Нет
- **Overwrite index.html**: Нет

#### 3.4 Деплой!

```powershell
firebase deploy
```

Через минуту получите ссылку типа:
```
https://box-voice-chat.web.app
```

---

## 🎉 Готово! Дайте ссылку игрокам

Отправьте игрокам ссылку на приложение:

```
🎮 Голосовой чат BOX готов!

Ссылка: https://ваш-проект.web.app

Как пользоваться:
1. Открой ссылку на телефоне
2. Зарегистрируйся (никнейм + пароль)
3. Выбери канал и подключайся
4. Готово! Работает в фоне во время игры

Каналы:
🎯 Резервуар (50 человек)
⚔️ Союз (50 человек)
🛡️ Штаб (только R4, 10 человек)
```

---

## 📱 Установка как приложение (PWA)

**На Android:**
1. Открыть сайт в Chrome
2. Меню → **"Добавить на главный экран"**
3. Готово! Работает как обычное приложение

**На iPhone:**
1. Открыть в Safari
2. Кнопка "Поделиться" → **"На экран Домой"**
3. Готово!

---

## 🔧 Альтернативные хостинги (кроме Firebase)

### Netlify (простой вариант)

1. Перейдите на https://www.netlify.com/
2. Зарегистрируйтесь через GitHub
3. Нажмите **"Add new site"** → **"Deploy manually"**
4. Перетащите папку `box-web-app` в окно
5. Готово! Получите ссылку типа `https://box-voice.netlify.app`

### Vercel

1. Перейдите на https://vercel.com/
2. Зарегистрируйтесь
3. **"Add New Project"** → **"Import"**
4. Выберите папку с приложением
5. Deploy!

### GitHub Pages (бесплатно)

1. Создайте репозиторий на GitHub: `box-voice-app`
2. Загрузите файлы
3. Settings → Pages → Source: **main** branch
4. Ссылка: `https://ваш-username.github.io/box-voice-app`

---

## 🛠️ Структура проекта

```
box-web-app/
├── index.html          # Страница входа
├── app.html            # Основное приложение
├── manifest.json       # PWA манифест
├── css/
│   └── styles.css      # Стили
├── js/
│   ├── firebase-config.js  # Конфиг Firebase
│   ├── auth.js         # Авторизация
│   ├── agora-service.js    # Голосовой чат
│   └── app.js          # Логика приложения
└── images/             # Иконки (создайте если нужно)
```

---

## ⚙️ Возможные проблемы

### Не работает голос

1. Проверьте App ID в `agora-service.js`
2. Разрешите микрофон в браузере
3. Используйте HTTPS (Firebase Hosting автоматически даёт)

### Не регистрируются пользователи

1. Проверьте конфиг в `firebase-config.js`
2. Убедитесь, что Email/Password включен в Firebase Authentication

### Не видно других участников

1. Проверьте правила Firebase Database
2. Убедитесь, что оба пользователя подключены к одному каналу

---

## 📊 Мониторинг

### Firebase Console
- **Authentication**: Количество пользователей
- **Realtime Database**: Активные сессии в реальном времени
- **Hosting**: Посещаемость сайта

### Agora Console
- **Usage**: Использованные минуты голосового чата
- **Quality**: Статистика качества связи

**Лимиты:**
- Firebase: Бесплатно до 100 одновременных подключений
- Agora: Бесплатно 10,000 минут в месяц

---

## 🔐 Безопасность для продакшена

### Обязательно для рабочей версии:

#### 1. Настройте токены Agora

Текущая версия работает **БЕЗ ТОКЕНОВ** (только для теста!)

Для продакшена нужен сервер генерации токенов:
- Firebase Functions
- Node.js сервер
- Инструкции: https://docs.agora.io/en/voice-calling/develop/authentication-workflow

#### 2. Обновите правила Firebase

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null",
        ".write": "auth.uid === $uid"
      }
    },
    "channels": {
      ".read": "auth != null",
      ".write": "false"
    },
    "sessions": {
      "$channelId": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```

---

## 💡 Советы

1. **Тестируйте на двух устройствах** перед раздачей игрокам
2. **Создайте тестовый аккаунт** для проверки
3. **Сообщите игрокам**, что нужно разрешить микрофон
4. **В Chrome** работает лучше всего на Android
5. **Добавьте на главный экран** для удобства

---

## 🆘 Поддержка

Если что-то не работает:

1. Откройте консоль браузера (F12)
2. Проверьте ошибки во вкладке Console
3. Убедитесь, что все конфиги правильные

---

**Готово! Теперь весь союз может координироваться голосом! 🎮⚔️🛡️**
