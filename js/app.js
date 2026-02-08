// Основное приложение BOX

let currentUser = null;
let currentChannel = null;
let participants = {};
let speakingUsers = new Set();
let channelsListener = null;
let sessionListener = null;

// Инициализация приложения
document.addEventListener('DOMContentLoaded', async () => {
    // Проверка авторизации
    const user = await utils.checkAuth();
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    utils.showLoader(true);
    
    try {
        // Загрузка данных пользователя
        const userSnapshot = await database.ref(`users/${user.uid}`).once('value');
        const userData = userSnapshot.val();
        
        currentUser = {
            uid: user.uid,
            nickname: userData.nickname,
            role: userData.role || 'participant'
        };
        
        // Обновление UI
        updateUserProfile();
        
        // Загрузка каналов
        await loadChannels();
        
        // Настройка обработчиков
        setupEventListeners();
        
        utils.showLoader(false);
        
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        utils.showLoader(false);
        utils.showError('Ошибка загрузки данных');
    }
});

// Обновление профиля пользователя
function updateUserProfile() {
    const avatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    
    if (avatar) avatar.textContent = currentUser.nickname.charAt(0).toUpperCase();
    if (userName) userName.textContent = currentUser.nickname;
    if (userRole) userRole.textContent = utils.formatRole(currentUser.role);
    
    // В настройках тоже
    const settingsNickname = document.getElementById('settingsNickname');
    const settingsRole = document.getElementById('settingsRole');
    
    if (settingsNickname) settingsNickname.textContent = currentUser.nickname;
    if (settingsRole) settingsRole.textContent = utils.formatRole(currentUser.role);
}

// Загрузка каналов
async function loadChannels() {
    try {
        const channelsSnapshot = await database.ref('channels').once('value');
        const channelsData = channelsSnapshot.val() || {};
        
        const channelsList = document.getElementById('channelsList');
        if (!channelsList) return;
        
        channelsList.innerHTML = '';
        
        Object.keys(channelsData).forEach(channelId => {
            const channel = channelsData[channelId];
            const isLocked = channel.roleRequired && channel.roleRequired !== currentUser.role;
            
            const card = createChannelCard(channel, isLocked);
            channelsList.appendChild(card);
        });
        
        // Обновляем счётчик
        const channelCount = document.getElementById('channelCount');
        if (channelCount) {
            const availableCount = Object.values(channelsData).filter(
                c => !c.roleRequired || c.roleRequired === currentUser.role
            ).length;
            channelCount.textContent = `${availableCount} доступно`;
        }
        
    } catch (error) {
        console.error('Ошибка загрузки каналов:', error);
    }
}

// Создание карточки канала
function createChannelCard(channel, isLocked) {
    const card = document.createElement('div');
    card.className = `channel-card ${isLocked ? 'locked' : ''}`;
    
    const occupancy = channel.currentUsers / channel.maxUsers;
    let badgeClass = 'free';
    let badgeText = 'Свободно';
    
    if (occupancy >= 0.8) {
        badgeClass = 'full';
        badgeText = occupancy >= 1 ? 'Полно' : 'Почти полно';
    } else if (occupancy >= 0.5) {
        badgeClass = 'filling';
        badgeText = 'Заполняется';
    }
    
    card.innerHTML = `
        <div class="channel-header">
            <div class="channel-icon">${channel.icon}</div>
            <div class="channel-info">
                <h3>${channel.name}${isLocked ? ' 🔒' : ''}</h3>
                <div class="code">${channel.code}</div>
            </div>
            <div class="channel-badge ${badgeClass}">${badgeText}</div>
        </div>
        <div class="channel-footer">
            <span>👥 ${channel.currentUsers}/${channel.maxUsers} онлайн</span>
            ${isLocked ? `<span>Только ${channel.roleRequired.toUpperCase()}</span>` : `<span style="color: var(--accent); font-weight: 600;">ПОДКЛЮЧИТЬСЯ →</span>`}
        </div>
        <div class="channel-progress">
            <div class="channel-progress-bar" style="width: ${occupancy * 100}%; background: var(--${badgeClass === 'free' ? 'success' : badgeClass === 'filling' ? 'warning' : 'danger'});"></div>
        </div>
    `;
    
    if (!isLocked) {
        card.addEventListener('click', () => joinChannel(channel));
    }
    
    return card;
}

// Подключение к каналу
async function joinChannel(channel) {
    if (channel.currentUsers >= channel.maxUsers) {
        utils.showNotification('Канал полон', 'error');
        return;
    }
    
    utils.showLoader(true);
    currentChannel = channel;
    
    try {
        // Инициализация Agora
        const initialized = await agoraService.init();
        if (!initialized) {
            throw new Error('Не удалось инициализировать голосовой чат');
        }
        
        // Настройка callback'ов
        agoraService.onUserJoined = onRemoteUserJoined;
        agoraService.onUserLeft = onRemoteUserLeft;
        agoraService.onVolumeIndicator = onVolumeIndicator;
        
        // Подключаемся к каналу
        const uid = Math.floor(Math.random() * 100000);
        await agoraService.joinChannel(channel.id, uid);
        
        // Добавляем себя в Firebase сессию
        await database.ref(`sessions/${channel.id}/activeUsers/${currentUser.uid}`).set({
            nickname: currentUser.nickname,
            role: currentUser.role,
            joinedAt: new Date().toISOString(),
            isMuted: false,
            isSpeaking: false,
            agoraUid: uid
        });
        
        // Увеличиваем счётчик участников
        await database.ref(`channels/${channel.id}/currentUsers`).transaction((current) => {
            return (current || 0) + 1;
        });
        
        // Слушаем изменения сессии
        listenToSession(channel.id);
        
        // Переключаемся на экран голосового чата
        showScreen('voiceScreen');
        updateVoiceScreen();
        
        utils.showLoader(false);
        utils.showNotification(`Подключено к ${channel.name}`, 'success');
        
    } catch (error) {
        console.error('Ошибка подключения:', error);
        utils.showLoader(false);
        utils.showNotification('Ошибка подключения к каналу', 'error');
        currentChannel = null;
    }
}

// Обновление экрана голосового чата
function updateVoiceScreen() {
    const channelName = document.getElementById('channelName');
    if (channelName) channelName.textContent = currentChannel.name;
    
    updateParticipantsList();
}

// Слушать изменения сессии
function listenToSession(channelId) {
    if (sessionListener) {
        sessionListener.off();
    }
    
    sessionListener = database.ref(`sessions/${channelId}/activeUsers`);
    
    sessionListener.on('value', (snapshot) => {
        participants = snapshot.val() || {};
        updateParticipantsList();
        updateParticipantCount();
    });
}

// Обновление списка участников
function updateParticipantsList() {
    const participantsList = document.getElementById('participantsList');
    if (!participantsList) return;
    
    participantsList.innerHTML = '';
    
    const participantsArray = Object.entries(participants).sort((a, b) => {
        // Сортировка: сначала говорящие, потом текущий пользователь, потом остальные
        const aIsSpeaking = speakingUsers.has(a[1].agoraUid);
        const bIsSpeaking = speakingUsers.has(b[1].agoraUid);
        
        if (aIsSpeaking && !bIsSpeaking) return -1;
        if (!aIsSpeaking && bIsSpeaking) return 1;
        
        if (a[0] === currentUser.uid) return -1;
        if (b[0] === currentUser.uid) return 1;
        
        return a[1].nickname.localeCompare(b[1].nickname);
    });
    
    participantsArray.forEach(([userId, participant]) => {
        const item = createParticipantItem(userId, participant);
        participantsList.appendChild(item);
    });
}

// Создание элемента участника
function createParticipantItem(userId, participant) {
    const isCurrentUser = userId === currentUser.uid;
    const isSpeaking = speakingUsers.has(participant.agoraUid);
    
    const item = document.createElement('div');
    item.className = `participant-item ${isSpeaking ? 'speaking' : ''}`;
    item.dataset.userId = userId;
    
    let roleBadge = '';
    if (participant.role === 'r4') {
        roleBadge = '<span class="role-badge r4">R4</span>';
    } else if (participant.role === 'r3') {
        rolebadge = '<span class="role-badge r3">R3</span>';
    }
    
    item.innerHTML = `
        <div class="participant-status ${isSpeaking ? 'speaking' : ''}"></div>
        <div class="participant-info">
            <h4>${participant.nickname}${roleBadge}${isCurrentUser ? ' (Вы)' : ''}</h4>
        </div>
        <div class="participant-icon">${participant.isMuted ? '🔇' : isSpeaking ? '🎤' : '🎙️'}</div>
    `;
    
    return item;
}

// Обновление счётчика участников
function updateParticipantCount() {
    const count = Object.keys(participants).length;
    const badge = document.getElementById('participantCount');
    if (badge) {
        badge.textContent = `${count}/${currentChannel.maxUsers}`;
    }
}

// Callbacks Agora
function onRemoteUserJoined(uid) {
    console.log(`Пользователь ${uid} присоединился`);
}

function onRemoteUserLeft(uid) {
    console.log(`Пользователь ${uid} покинул`);
    speakingUsers.delete(uid);
    updateParticipantsList();
}

function onVolumeIndicator(uid, level) {
    const isSpeaking = level > 10; // Порог Voice Activation
    
    if (isSpeaking) {
        speakingUsers.add(uid);
    } else {
        speakingUsers.delete(uid);
    }
    
    // Обновляем UI если это наш пользователь
    if (uid === agoraService.uid) {
        database.ref(`sessions/${currentChannel.id}/activeUsers/${currentUser.uid}/isSpeaking`)
            .set(isSpeaking);
    }
    
    // Обновляем отображение
    updateParticipantsList();
}

// Покинуть канал
async function leaveChannel() {
    if (!currentChannel) return;
    
    utils.showLoader(true);
    
    try {
        // Отключаемся от Agora
        await agoraService.leaveChannel();
        
        // Удаляем себя из Firebase сессии
        await database.ref(`sessions/${currentChannel.id}/activeUsers/${currentUser.uid}`).remove();
        
        // Уменьшаем счётчик участников
        await database.ref(`channels/${currentChannel.id}/currentUsers`).transaction((current) => {
            return Math.max((current || 1) - 1, 0);
        });
        
        // Останавливаем слушатель
        if (sessionListener) {
            sessionListener.off();
            sessionListener = null;
        }
        
        // Очищаем данные
        currentChannel = null;
        participants = {};
        speakingUsers.clear();
        
        // Возвращаемся на экран каналов
        showScreen('channelsScreen');
        await loadChannels();
        
        utils.showLoader(false);
        utils.showNotification('Вы покинули канал', 'success');
        
    } catch (error) {
        console.error('Ошибка при выходе из канала:', error);
        utils.showLoader(false);
    }
}

// Переключение экранов
function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Кнопка настроек
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            showScreen('settingsScreen');
        });
    }
    
    // Закрыть настройки
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    if (closeSettingsBtn) {
        closeSettingsBtn.addEventListener('click', () => {
            showScreen('channelsScreen');
        });
    }
    
    // Кнопка назад из голосового чата
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (confirm('Покинуть голосовой канал?')) {
                leaveChannel();
            }
        });
    }
    
    // Кнопка покинуть канал
    const leaveBtn = document.getElementById('leaveBtn');
    if (leaveBtn) {
        leaveBtn.addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите покинуть канал?')) {
                leaveChannel();
            }
        });
    }
    
    // Кнопка мута
    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
        muteBtn.addEventListener('click', async () => {
            const isMuted = await agoraService.toggleMute();
            
            muteBtn.classList.toggle('danger', isMuted);
            muteBtn.classList.toggle('success', !isMuted);
            
            const icon = muteBtn.querySelector('.icon');
            const label = muteBtn.querySelector('.label');
            
            if (isMuted) {
                icon.textContent = '🔇';
                label.textContent = 'Включить';
            } else {
                icon.textContent = '🎤';
                label.textContent = 'Микрофон';
            }
            
            // Обновляем в Firebase
            if (currentChannel) {
                database.ref(`sessions/${currentChannel.id}/activeUsers/${currentUser.uid}/isMuted`)
                    .set(isMuted);
            }
        });
    }
    
    // Кнопка динамика
    const speakerBtn = document.getElementById('speakerBtn');
    if (speakerBtn) {
        let speakerOn = true;
        speakerBtn.addEventListener('click', () => {
            speakerOn = !speakerOn;
            // Примечание: в Web SDK динамик управляется через системные настройки
            speakerBtn.classList.toggle('active', speakerOn);
            
            const icon = speakerBtn.querySelector('.icon');
            icon.textContent = speakerOn ? '🔊' : '🔇';
        });
    }
    
    // Выход из аккаунта
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            if (confirm('Выйти из аккаунта?')) {
                try {
                    // Если в канале - сначала выходим
                    if (currentChannel) {
                        await leaveChannel();
                    }
                    
                    await auth.signOut();
                    window.location.href = 'index.html';
                } catch (error) {
                    console.error('Ошибка выхода:', error);
                    utils.showNotification('Ошибка выхода', 'error');
                }
            }
        });
    }
}

// Обработка закрытия вкладки/браузера
window.addEventListener('beforeunload', async (e) => {
    if (currentChannel) {
        // Пытаемся корректно выйти из канала
        await leaveChannel();
    }
});

// Обработка потери соединения
window.addEventListener('offline', () => {
    utils.showNotification('Нет подключения к интернету', 'error');
});

window.addEventListener('online', () => {
    utils.showNotification('Подключение восстановлено', 'success');
});
