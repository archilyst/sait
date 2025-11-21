class GameStatsAPI {
    constructor() {
        this.baseURL = 'http://localhost:3000/api';
        this.token = localStorage.getItem('authToken') || 'demo-token-12345';
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        console.log(`API Request: ${url}`, options);
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);
            console.log('API Response status:', response.status);
            
            if (response.status === 401) {
                this.handleUnauthorized();
                throw new Error('Неавторизованный доступ');
            }

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
            }

            const data = await response.json();
            console.log('API Response data:', data);
            return data;

        } catch (error) {
            console.error('API request failed:', error);
            throw new Error(`Сервер недоступен: ${error.message}`);
        }
    }

    handleUnauthorized() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    // Авторизация
    async login(email, password) {
        console.log('API: Login attempt for', email);
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    async register(email, password) {
        console.log('API: Register attempt for', email);
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    }

    // Данные дашборда
    async getNews() {
        return this.request('/stats/news');
    }

    async getCsStats() {
        return this.request('/stats/cs');
    }

    async getBsStats() {
        return this.request('/stats/bs');
    }

    async getWeather() {
        return this.request('/stats/weather');
    }

    async getMatches() {
        return this.request('/stats/matches');
    }

    // ✅ МЕТОДЫ ДЛЯ ДАННЫХ ПАРСЕРОВ
    async getParserData(dataType) {
        return this.request(`/parser-data/${dataType}`);
    }

    async getAllParserData() {
        return this.request('/parser-data');
    }

    async getSportsNews() {
        return this.getParserData('sports_news');
    }

    async getMoscowNews() {
        return this.getParserData('moscow_news');
    }

    async getTournamentSchedule() {
        return this.getParserData('schedule');
    }

    async getRealWeather() {
        return this.getParserData('weather');
    }
}

// Глобальный экземпляр API
console.log('Creating API instance...');
window.api = new GameStatsAPI();