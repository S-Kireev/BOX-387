// Авторизация и регистрация

document.addEventListener('DOMContentLoaded', async () => {
    // Проверка авторизации
    const user = await utils.checkAuth();
    if (user) {
        window.location.href = 'app.html';
        return;
    }
    
    // Переключение табов
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(`${targetTab}Form`).classList.add('active');
        });
    });
    
    // Обработка входа
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nickname = document.getElementById('loginNickname').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        if (!nickname || !password) {
            utils.showError('Заполните все поля');
            return;
        }
        
        utils.showLoader(true);
        
        try {
            // Формируем email из никнейма
            const email = `${nickname.toLowerCase()}@box387.local`;
            
            // Вход
            await auth.signInWithEmailAndPassword(email, password);
            
            utils.showNotification('Вход выполнен успешно!', 'success');
            
            setTimeout(() => {
                window.location.href = 'app.html';
            }, 500);
            
        } catch (error) {
            utils.showLoader(false);
            console.error('Ошибка входа:', error);
            
            let errorMessage = 'Ошибка входа';
            if (error.code === 'auth/user-not-found') {
                errorMessage = 'Пользователь не найден';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'Неверный пароль';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Некорректный никнейм';
            }
            
            utils.showError(errorMessage);
        }
    });
    
    // Обработка регистрации
    const registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nickname = document.getElementById('registerNickname').value.trim();
        const password = document.getElementById('registerPassword').value;
        const role = document.getElementById('registerRole').value;
        
        if (!nickname || !password) {
            utils.showError('Заполните все поля');
            return;
        }
        
        if (nickname.length < 3) {
            utils.showError('Никнейм должен быть минимум 3 символа');
            return;
        }
        
        if (password.length < 6) {
            utils.showError('Пароль должен быть минимум 6 символов');
            return;
        }
        
        utils.showLoader(true);
        
        try {
            // Формируем email из никнейма
            const email = `${nickname.toLowerCase()}@box387.local`;
            
            // Регистрация
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            // Сохраняем данные пользователя в базу
            await database.ref(`users/${user.uid}`).set({
                nickname: nickname,
                role: role,
                createdAt: new Date().toISOString(),
                channels: []
            });
            
            utils.showNotification('Регистрация успешна!', 'success');
            
            setTimeout(() => {
                window.location.href = 'app.html';
            }, 500);
            
        } catch (error) {
            utils.showLoader(false);
            console.error('Ошибка регистрации:', error);
            
            let errorMessage = 'Ошибка регистрации';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'Этот никнейм уже занят';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Слишком простой пароль';
            }
            
            utils.showError(errorMessage);
        }
    });
});
