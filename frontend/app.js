class TelegramAuth {
    constructor() {
        this.tg = window.Telegram.WebApp;
        this.backendUrl = 'https://your-backend-url.railway.app'; // Заменить на реальный URL
        this.isAuthenticated = false;
        
        this.init();
    }

    init() {
        this.tg.ready();
        this.bindEvents();
        
        // Проверяем, может пользователь уже авторизован
        this.checkExistingAuth();
    }

    bindEvents() {
        document.getElementById('authBtn').addEventListener('click', () => {
            this.authenticate();
        });
    }

    async authenticate() {
        try {
            // Получаем данные от Telegram
            const initData = this.tg.initData;
            
            if (!initData) {
                alert('Telegram data not available');
                return;
            }

            // Отправляем на бэкенд для проверки
            const response = await fetch(`${this.backendUrl}/auth/telegram`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    initData: initData
                })
            });

            const result = await response.json();

            if (result.status === 'success') {
                this.handleSuccessAuth(result.user);
            } else {
                alert('Ошибка авторизации');
            }

        } catch (error) {
            console.error('Auth error:', error);
            alert('Ошибка соединения');
        }
    }

    handleSuccessAuth(user) {
        this.isAuthenticated = true;
        
        // Обновляем интерфейс
        this.updateUserInterface(user);
        
        // Сохраняем в localStorage
        localStorage.setItem('tg_user', JSON.stringify(user));
        
        // Меняем состояние
        document.body.classList.add('authenticated');
    }

    updateUserInterface(user) {
        // Обновляем аватарку
        const avatarEl = document.getElementById('userAvatar');
        if (user.photo_url) {
            avatarEl.innerHTML = `<img src="${user.photo_url}" alt="Avatar" class="avatar-img">`;
        } else {
            const initials = user.first_name ? user.first_name[0] : 'U';
            avatarEl.innerHTML = `<div class="avatar-placeholder">${initials}</div>`;
        }

        // Обновляем имя пользователя
        const usernameEl = document.getElementById('username');
        const displayName = user.username 
            ? `@${user.username}`
            : `${user.first_name} ${user.last_name || ''}`.trim();
        
        usernameEl.textContent = displayName;
    }

    checkExistingAuth() {
        const savedUser = localStorage.getItem('tg_user');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            this.handleSuccessAuth(user);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new TelegramAuth();
});