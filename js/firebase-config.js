// Firebase Configuration
// Конфигурация для BOX Voice Chat

const firebaseConfig = {
    apiKey: "AIzaSyB54uPY01j_WVfRb-nKCz-gQZUwgqqfUUQ",
    authDomain: "box-voice-chat.firebaseapp.com",
    databaseURL: "https://box-voice-chat-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "box-voice-chat",
    storageBucket: "box-voice-chat.firebasestorage.app",
    messagingSenderId: "763649443103",
    appId: "1:763649443103:web:e634cea8d3c96ed7d25c2a",
    measurementId: "G-71GW8F60YP"
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);

// Экспорт сервисов
const auth = firebase.auth();
const database = firebase.database();

// Вспомогательные функции
const utils = {
    // Показать уведомление
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    },
    
    // Показать/скрыть загрузчик
    showLoader(show = true) {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.classList.toggle('hidden', !show);
        }
    },
    
    // Показать ошибку
    showError(message, elementId = 'errorMessage') {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.add('show');
            setTimeout(() => {
                errorEl.classList.remove('show');
            }, 5000);
        }
    },
    
    // Проверка авторизации
    checkAuth() {
        return new Promise((resolve) => {
            firebase.auth().onAuthStateChanged((user) => {
                resolve(user);
            });
        });
    },
    
    // Получить роль пользователя
    async getUserRole(userId) {
        const snapshot = await database.ref(`users/${userId}/role`).once('value');
        return snapshot.val() || 'participant';
    },
    
    // Форматирование роли
    formatRole(role) {
        const roles = {
            'r4': 'R4 (Лидер)',
            'r3': 'R3 (Офицер)',
            'participant': 'Участник'
        };
        return roles[role] || 'Участник';
    }
};

// Каналы по умолчанию
const DEFAULT_CHANNELS = [
    {
        id: 'BOX387-RES',
        name: 'Резервуар',
        code: 'BOX387-RES',
        icon: '🎯',
        maxUsers: 50,
        currentUsers: 0,
        roleRequired: null
    },
    {
        id: 'BOX387-ALL',
        name: 'Союз',
        code: 'BOX387-ALL',
        icon: '⚔️',
        maxUsers: 50,
        currentUsers: 0,
        roleRequired: null
    },
    {
        id: 'BOX387-HQ',
        name: 'Штаб',
        code: 'BOX387-HQ',
        icon: '🛡️',
        maxUsers: 10,
        currentUsers: 0,
        roleRequired: 'r4'
    }
];

// Инициализация каналов в базе данных (если их нет)
async function initializeChannels() {
    try {
        for (const channel of DEFAULT_CHANNELS) {
            const channelRef = database.ref(`channels/${channel.id}`);
            const snapshot = await channelRef.once('value');
            
            if (!snapshot.exists()) {
                await channelRef.set(channel);
            }
        }
    } catch (error) {
        console.error('Ошибка инициализации каналов:', error);
    }
}

// Запуск инициализации при загрузке
if (typeof window !== 'undefined') {
    window.addEventListener('load', initializeChannels);
}
