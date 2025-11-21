class AuthManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.init();
    }

    init() {
        this.bindEvents();
        // Задержка для избежания цикла перенаправлений
        setTimeout(() => {
            this.checkAuthState();
        }, 100);
    }

    bindEvents() {
        // Кнопка "Зарегистрироваться" - показать форму регистрации
        const showRegisterBtn = document.getElementById('showRegister');
        const showLoginBtn = document.getElementById('showLogin');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (showRegisterBtn) {
            showRegisterBtn.addEventListener('click', () => this.showRegisterForm());
        }
        
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', () => this.showLoginForm());
        }
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Кнопка выхода
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    showRegisterForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
        }
    }

    showLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            registerForm.classList.add('hidden');
            loginForm.classList.remove('hidden');
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        console.log('Обрабатываем вход');
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        console.log('Email:', email, 'Password:', password);

        // Валидация
        if (!email || !password) {
            alert('Заполните все поля');
            return;
        }

        try {
            // Локальная авторизация
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);
            
            if (!user) {
                throw new Error('Неверный email или пароль');
            }

            console.log('Успешный вход:', user);
            
            // Сохраняем полную копию пользователя из массива users
            this.currentUser = { ...user };
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            // Переходим на дашборд
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            console.error('Ошибка входа:', error);
            alert('Ошибка входа: ' + error.message);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        console.log('Обрабатываем регистрацию');
        
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const passwordConfirm = document.getElementById('registerPasswordConfirm').value;

        // Валидация
        if (!email || !password || !passwordConfirm) {
            alert('Заполните все поля');
            return;
        }

        if (password !== passwordConfirm) {
            alert('Пароли не совпадают');
            return;
        }

        if (password.length < 6) {
            alert('Пароль должен быть не менее 6 символов');
            return;
        }

        try {
            // Локальная регистрация
            let users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Проверяем, существует ли пользователь
            if (users.find(u => u.email === email)) {
                throw new Error('Пользователь с таким email уже существует');
            }

            // Создаем нового пользователя с полной структурой
            const newUser = {
                email: email,
                password: password,
                csNick: '',
                bsNick: '',
                mainGame: 'cs',
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Сохраняем как текущего пользователя
            this.currentUser = newUser;
            localStorage.setItem('currentUser', JSON.stringify(newUser));

            console.log('Успешная регистрация:', newUser);
            
            // Переходим на дашборд
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            console.error('Ошибка регистрации:', error);
            alert('Ошибка регистрации: ' + error.message);
        }
    }

    checkAuthState() {
    const currentPath = window.location.pathname;
    const pageName = currentPath.split('/').pop();
    console.log('Проверка авторизации. Текущая страница:', pageName);
    console.log('Текущий пользователь:', this.currentUser);

    // Если на странице входа и пользователь авторизован - перенаправляем на дашборд
    if (pageName === 'index.html' || pageName === '' || currentPath.endsWith('/')) {
        if (this.currentUser) {
            console.log('Пользователь уже авторизован, перенаправляем на дашборд');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 100);
        }
        return;
    }
    
    // Если на защищенных страницах и пользователь не авторизован - перенаправляем на вход
    if ((pageName === 'dashboard.html' || pageName === 'profile.html') && !this.currentUser) {
        console.log('Пользователь не авторизован, перенаправляем на вход');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 100);
    }
    }

    logout() {
    console.log('Выход из системы');
    
    // Очищаем данные сессии
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    
    // Добавляем небольшую задержку для гарантии очистки
    setTimeout(() => {
        console.log('Переход на страницу входа');
        window.location.href = 'index.html';
    }, 50);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    console.log('Инициализация AuthManager...');
    window.auth = new AuthManager();
});