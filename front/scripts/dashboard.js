class Dashboard {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.init();
    }

    async init() {
        await this.checkAuth();
        this.bindEvents();
        await this.loadAllData();
    }

    async checkAuth() {
        await new Promise(resolve => setTimeout(resolve, 50));
        
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            console.log('Не авторизован, перенаправляем на вход');
            window.location.href = 'index.html';
            return;
        }
        
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = currentUser.email.split('@')[0];
        }
    }

    bindEvents() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    logout() {
        if (window.auth) {
            window.auth.logout();
        } else {
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
    }

    async refreshWidget(widgetType) {
        const refreshMethods = {
            'news-widget': () => this.loadNews(),
            'cs-stats': () => this.loadCsStats(),
            'bs-stats': () => this.loadBsStats(),
            'weather-widget': () => this.loadWeather(),
            'matches-widget': () => this.loadMatches(),
            'sports-news-widget': () => this.loadSportsNews(),
            'moscow-news-widget': () => this.loadMoscowNews(),
            'tournament-widget': () => this.loadTournamentSchedule(),
            'real-weather-widget': () => this.loadRealWeather()
        };

        if (refreshMethods[widgetType]) {
            await refreshMethods[widgetType]();
        }
    }

    async loadAllData() {
        this.showLoading(true);
        
        try {
            await Promise.all([
                this.loadNews(),
                this.loadCsStats(),
                this.loadBsStats(),
                this.loadWeather(),
                this.loadMatches(),
                this.loadParserData()
            ]);
            
            this.animateWidgets();
        } catch (error) {
            this.showError('Ошибка загрузки данных');
        } finally {
            this.showLoading(false);
        }
    }

    animateWidgets() {
        const widgets = document.querySelectorAll('.widget');
        widgets.forEach((widget, index) => {
            widget.style.animationDelay = `${index * 0.1}s`;
            widget.classList.add('fade-in');
        });
    }

    // ✅ МЕТОДЫ ДЛЯ ДАННЫХ ПАРСЕРОВ
    async loadParserData() {
        try {
            const parserData = await api.getAllParserData();
            this.renderParserData(parserData);
        } catch (error) {
            console.error('Error loading parser data:', error);
        }
    }

    renderParserData(data) {
        if (data.weather && data.weather.status === 'success') {
            this.renderRealWeather(data.weather);
        }
        if (data.sports_news && data.sports_news.status === 'success') {
            this.renderSportsNews(data.sports_news);
        }
        if (data.schedule && data.schedule.status === 'success') {
            this.renderTournamentSchedule(data.schedule);
        }
        if (data.moscow_news && data.moscow_news.status === 'success') {
            this.renderMoscowNews(data.moscow_news);
        }
    }

    renderRealWeather(weather) {
        const container = document.getElementById('realWeatherData');
        if (!container) return;

        if (weather.temperatures && weather.temperatures.length > 0) {
            const times = ['3am', '9am', '3pm', '9pm'];
            const temps = weather.temperatures;
            
            container.innerHTML = `
                <div class="weather-current">
                    <div class="current-temp">${weather.current_temp || temps[0] || 'N/A'}°C</div>
                    <div class="weather-city">${weather.city || 'Moscow'}</div>
                </div>
                <div class="weather-forecast">
                    ${times.map((time, index) => `
                        <div class="forecast-item">
                            <div class="forecast-time">${time}</div>
                            <div class="forecast-temp">${temps[index] || 'N/A'}°C</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            container.innerHTML = '<div class="error-message">Данные о погоде недоступны</div>';
        }
    }

    renderSportsNews(sportsNews) {
        const container = document.getElementById('sportsNewsData');
        if (!container) return;

        if (sportsNews.news && sportsNews.news.length > 0) {
            container.innerHTML = `
                <div class="sports-news-list">
                    ${sportsNews.news.slice(0, 5).map((news, index) => `
                        <div class="sports-news-item" style="animation-delay: ${index * 0.1}s">
                            <div class="sports-news-text">${this.escapeHtml(news)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            container.innerHTML = '<div class="error-message">Спортивные новости недоступны</div>';
        }
    }

    renderTournamentSchedule(schedule) {
        const container = document.getElementById('tournamentScheduleData');
        if (!container) return;

        if (schedule.events && schedule.events.length > 0) {
            container.innerHTML = `
                <div class="tournament-list">
                    ${schedule.events.slice(0, 5).map((event, index) => `
                        <div class="tournament-item" style="animation-delay: ${index * 0.1}s">
                            <div class="tournament-name">${this.escapeHtml(event.name)}</div>
                            <div class="tournament-tier ${event.tier.toLowerCase().replace('-', '')}">${event.tier}</div>
                            <div class="tournament-dates">${this.escapeHtml(event.dates)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            container.innerHTML = '<div class="error-message">Расписание турниров недоступно</div>';
        }
    }

    renderMoscowNews(moscowNews) {
        const container = document.getElementById('moscowNewsData');
        if (!container) return;

        if (moscowNews.news && moscowNews.news.length > 0) {
            container.innerHTML = `
                <div class="moscow-news-list">
                    ${moscowNews.news.slice(0, 5).map((news, index) => `
                        <div class="moscow-news-item" style="animation-delay: ${index * 0.1}s">
                            <div class="moscow-news-text">${this.escapeHtml(news)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            container.innerHTML = '<div class="error-message">Новости Москвы недоступны</div>';
        }
    }

    async loadSportsNews() {
        try {
            const sportsNews = await api.getSportsNews();
            this.renderSportsNews(sportsNews);
        } catch (error) {
            console.error('Error loading sports news:', error);
            this.showWidgetError('sportsNewsData', 'Ошибка загрузки спортивных новостей');
        }
    }

    async loadMoscowNews() {
        try {
            const moscowNews = await api.getMoscowNews();
            this.renderMoscowNews(moscowNews);
        } catch (error) {
            console.error('Error loading moscow news:', error);
            this.showWidgetError('moscowNewsData', 'Ошибка загрузки новостей Москвы');
        }
    }

    async loadTournamentSchedule() {
        try {
            const schedule = await api.getTournamentSchedule();
            this.renderTournamentSchedule(schedule);
        } catch (error) {
            console.error('Error loading tournament schedule:', error);
            this.showWidgetError('tournamentScheduleData', 'Ошибка загрузки расписания турниров');
        }
    }

    async loadRealWeather() {
        try {
            const weather = await api.getRealWeather();
            this.renderRealWeather(weather);
        } catch (error) {
            console.error('Error loading real weather:', error);
            this.showWidgetError('realWeatherData', 'Ошибка загрузки погоды');
        }
    }

    // СТАТИСТИКА CS - ВОЗВРАЩАЕМ 4 СЕКЦИИ
    async loadCsStats() {
        try {
            const stats = await api.getCsStats();
            console.log('CS Stats from API:', stats);
            this.renderCsStats(stats);
        } catch (error) {
            console.error('Error loading CS stats:', error);
            this.showWidgetError('csStats', 'Ошибка загрузки статистики CS2');
        }
    }

    renderCsStats(stats) {
        const container = document.getElementById('csStats');
        if (!container) return;

        console.log('Rendering CS stats:', stats);

        // Если статистика пустая
        if (!stats || Object.keys(stats).length === 0 || this.isEmptyStats(stats)) {
            container.innerHTML = `
                <div class="no-data-message">
                    <p>📊 Статистика CS2 пока недоступна</p>
                    <p class="small-text">Данные обновляются автоматически</p>
                </div>
            `;
            return;
        }

        // ВОЗВРАЩАЕМ 4 СЕКЦИИ КАК БЫЛО
        const sections = [
            {
                title: '🎯 Avg.KDR',
                data: [
                    { label: 'AVG:', value: stats.avg_kdr, className: 'highlight' },
                    { label: 'KPR:', value: stats.kpr },
                    { label: 'Kills:', value: this.formatNumber(stats.kills) },
                    { label: 'Deaths:', value: this.formatNumber(stats.deaths) }
                ]
            },
            {
                title: '⭐ FA Rating',
                data: [
                    { label: 'Rating:', value: stats.rating, className: 'highlight' },
                    { label: 'HLTV:', value: stats.hltv_rating },
                    { label: 'Kills:', value: this.formatNumber(stats.kills) },
                    { label: 'Deaths:', value: this.formatNumber(stats.deaths) }
                ]
            },
            {
                title: '🏆 Winrate',
                data: [
                    { label: 'Winrate:', value: stats.winrate ? `${stats.winrate}%` : '-', className: 'highlight' },
                    { label: 'Matches:', value: stats.matches },
                    { label: 'Wins:', value: stats.wins, className: 'success' },
                    { label: 'Losses:', value: stats.losses, className: 'danger' }
                ]
            },
            {
                title: '📈 ELO',
                data: [
                    { label: 'Current:', value: stats.elo, className: 'highlight' },
                    { label: 'Highest:', value: stats.highest_elo, className: 'success' },
                    { label: 'Lowest:', value: stats.lowest_elo, className: 'danger' },
                    { label: 'Average:', value: stats.avg_elo }
                ]
            }
        ];

        container.innerHTML = sections.map(section => `
            <div class="cs-stat-section">
                <h4>${section.title}</h4>
                ${section.data.map(item => `
                    <div class="stat-line">
                        <span>${item.label}</span>
                        <span class="${item.className || ''}">${item.value || '-'}</span>
                    </div>
                `).join('')}
            </div>
        `).join('');
    }

    // СТАТИСТИКА BS
    async loadBsStats() {
        try {
            const stats = await api.getBsStats();
            console.log('BS Stats from API:', stats);
            this.renderBsStats(stats);
        } catch (error) {
            console.error('Error loading BS stats:', error);
            this.showWidgetError('bsStats', 'Ошибка загрузки статистики BS');
        }
    }

    renderBsStats(stats) {
        console.log('Rendering BS stats:', stats);

        // Если статистика пустая
        if (!stats || Object.keys(stats).length === 0 || this.isEmptyStats(stats)) {
            const container = document.getElementById('bsStats');
            if (container) {
                container.innerHTML = `
                    <div class="no-data-message">
                        <p>🎮 Статистика BS пока недоступна</p>
                        <p class="small-text">Данные обновляются автоматически</p>
                    </div>
                `;
            }
            return;
        }

        // Обновляем отдельные элементы статистики
        const statElements = [
            { id: 'bsTrophies', value: stats.trophies },
            { id: 'bsRank', value: stats.rank || 'Не указан' },
            { id: 'bsXP', value: this.formatNumber(stats.experience) },
            { id: 'bsWins3v3', value: stats.wins_3v3 },
            { id: 'bsWinsSolo', value: stats.wins_solo },
            { id: 'bsWinsDuo', value: stats.wins_duo }
        ];

        statElements.forEach(({ id, value }) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = this.formatValue(value);
            }
        });
    }

    // ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
    isEmptyStats(stats) {
        if (!stats) return true;
        
        // Проверяем, есть ли хотя бы одно не-нулевое значение
        const values = Object.values(stats);
        return !values.some(value => 
            value !== null && 
            value !== undefined && 
            value !== 0 && 
            value !== '0' && 
            value !== '' &&
            value !== 'N/A'
        );
    }

    formatValue(value) {
        if (value === null || value === undefined || value === '' || value === 'N/A') {
            return '-';
        }
        
        if (typeof value === 'number') {
            // Для дробных чисел округляем до 2 знаков
            if (value % 1 !== 0) {
                return value.toFixed(2);
            }
            return value.toString();
        }
        
        return value.toString();
    }

    formatNumber(num) {
        if (!num && num !== 0) return '-';
        if (typeof num !== 'number') return num;
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showWidgetError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<div class="error-message">${message}</div>`;
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        const content = document.getElementById('dashboardContent');
        
        if (show) {
            overlay.style.display = 'flex';
            if (content) content.style.opacity = '0.5';
        } else {
            overlay.style.display = 'none';
            if (content) content.style.opacity = '1';
        }
    }

    showError(message) {
        console.error('Dashboard Error:', message);
        alert(message);
    }

    // Остальные методы
    async loadNews() {
        try {
            const news = await api.getNews();
            this.renderNews(news);
        } catch (error) {
            console.error('Error loading news:', error);
            this.showWidgetError('newsList', 'Ошибка загрузки новостей');
        }
    }

    renderNews(news) {
        // Этот метод может не использоваться, если у вас нет newsList элемента
        console.log('News data:', news);
    }

    async loadWeather() {
        try {
            const weather = await api.getWeather();
            this.renderWeather(weather);
        } catch (error) {
            console.error('Error loading weather:', error);
        }
    }

    renderWeather(weather) {
        // Этот метод может не использоваться
        console.log('Weather data:', weather);
    }

    async loadMatches() {
        try {
            const matches = await api.getMatches();
            this.renderMatches(matches);
        } catch (error) {
            console.error('Error loading matches:', error);
        }
    }

    renderMatches(matches) {
        // Этот метод может не использоваться
        console.log('Matches data:', matches);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});