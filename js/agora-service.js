// Agora Voice Chat Service
// Конфигурация для BOX Voice Chat

// App ID от Agora.io
const AGORA_APP_ID = 'eacbdf90f9b34f5aa9be2051f1e979f4';

class AgoraService {
    constructor() {
        this.client = null;
        this.localAudioTrack = null;
        this.remoteUsers = {};
        this.isMuted = false;
        this.currentChannel = null;
        this.uid = null;
        
        // Callbacks
        this.onUserJoined = null;
        this.onUserLeft = null;
        this.onVolumeIndicator = null;
    }
    
    // Инициализация
    async init() {
        try {
            this.client = AgoraRTC.createClient({
                mode: 'rtc',
                codec: 'vp8'
            });
            
            // Обработка событий
            this.client.on('user-published', async (user, mediaType) => {
                await this.client.subscribe(user, mediaType);
                
                if (mediaType === 'audio') {
                    user.audioTrack.play();
                    this.remoteUsers[user.uid] = user;
                    
                    if (this.onUserJoined) {
                        this.onUserJoined(user.uid);
                    }
                }
            });
            
            this.client.on('user-unpublished', (user, mediaType) => {
                if (mediaType === 'audio') {
                    delete this.remoteUsers[user.uid];
                    
                    if (this.onUserLeft) {
                        this.onUserLeft(user.uid);
                    }
                }
            });
            
            this.client.on('user-left', (user) => {
                delete this.remoteUsers[user.uid];
                
                if (this.onUserLeft) {
                    this.onUserLeft(user.uid);
                }
            });
            
            // Мониторинг громкости для Voice Activation
            this.client.enableAudioVolumeIndicator();
            
            this.client.on('volume-indicator', (volumes) => {
                if (this.onVolumeIndicator) {
                    volumes.forEach((volume) => {
                        this.onVolumeIndicator(volume.uid, volume.level);
                    });
                }
            });
            
            console.log('Agora инициализирован');
            return true;
            
        } catch (error) {
            console.error('Ошибка инициализации Agora:', error);
            return false;
        }
    }
    
    // Подключение к каналу
    async joinChannel(channelId, uid) {
        try {
            if (!this.client) {
                await this.init();
            }
            
            // Создаём локальный аудио трек
            this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
                encoderConfig: 'music_standard',
                AEC: true, // Эхоподавление
                ANS: true, // Шумоподавление
                AGC: true  // Автоматическая регулировка усиления
            });
            
            // Подключаемся к каналу
            // ВНИМАНИЕ: Для тестирования token = null
            // Для продакшена нужен сервер генерации токенов!
            this.uid = await this.client.join(
                AGORA_APP_ID,
                channelId,
                null,
                uid
            );
            
            // Публикуем аудио
            await this.client.publish([this.localAudioTrack]);
            
            this.currentChannel = channelId;
            
            console.log(`Подключено к каналу ${channelId} с UID ${this.uid}`);
            return true;
            
        } catch (error) {
            console.error('Ошибка подключения к каналу:', error);
            throw error;
        }
    }
    
    // Отключение от канала
    async leaveChannel() {
        try {
            // Останавливаем локальный трек
            if (this.localAudioTrack) {
                this.localAudioTrack.stop();
                this.localAudioTrack.close();
                this.localAudioTrack = null;
            }
            
            // Покидаем канал
            if (this.client) {
                await this.client.leave();
            }
            
            this.currentChannel = null;
            this.remoteUsers = {};
            
            console.log('Канал покинут');
            return true;
            
        } catch (error) {
            console.error('Ошибка отключения от канала:', error);
            return false;
        }
    }
    
    // Mute/Unmute микрофона
    async toggleMute() {
        if (!this.localAudioTrack) return false;
        
        this.isMuted = !this.isMuted;
        await this.localAudioTrack.setEnabled(!this.isMuted);
        
        console.log(`Микрофон ${this.isMuted ? 'выключен' : 'включен'}`);
        return this.isMuted;
    }
    
    // Установить мут
    async setMute(muted) {
        if (!this.localAudioTrack) return;
        
        this.isMuted = muted;
        await this.localAudioTrack.setEnabled(!this.isMuted);
    }
    
    // Регулировка громкости удалённого пользователя
    setRemoteUserVolume(uid, volume) {
        const user = this.remoteUsers[uid];
        if (user && user.audioTrack) {
            // volume: 0-100
            user.audioTrack.setVolume(volume);
        }
    }
    
    // Получить список удалённых пользователей
    getRemoteUsers() {
        return Object.keys(this.remoteUsers).map(uid => parseInt(uid));
    }
    
    // Проверка, подключён ли пользователь
    isUserConnected(uid) {
        return uid in this.remoteUsers;
    }
    
    // Очистка
    async dispose() {
        await this.leaveChannel();
        
        if (this.client) {
            this.client.removeAllListeners();
            this.client = null;
        }
    }
}

// Создаём глобальный экземпляр
const agoraService = new AgoraService();
