class ProfileManager {
    constructor() {
        setTimeout(() => {
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser) {
                window.location.href = 'index.html';
                return;
            }
            this.init();
        }, 100);
    }

    init() {
        this.bindEvents();
        this.loadProfile();
    }

    bindEvents() {
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.saveProfile(e));
        }
    }

    loadProfile() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            const csNickInput = document.getElementById('profileCsNick');
            const bsNickInput = document.getElementById('profileBsNick');
            
            if (csNickInput) csNickInput.value = currentUser.csNick || '';
            if (bsNickInput) bsNickInput.value = currentUser.bsNick || '';
            
            this.updateConnectionStatus();
        }
    }

    async saveProfile(e) {
        e.preventDefault();
        
        let currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Пользователь не авторизован');
            return;
        }

        const csNick = document.getElementById('profileCsNick').value.trim();
        const bsNick = document.getElementById('profileBsNick').value.trim();

        // Обновляем данные пользователя
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        
        if (userIndex !== -1) {
            users[userIndex] = {
                ...users[userIndex],
                csNick: csNick,
                bsNick: bsNick,
                updatedAt: new Date().toISOString()
            };
            
            localStorage.setItem('users', JSON.stringify(users));
            currentUser = { ...currentUser, csNick, bsNick };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            alert('Ошибка сохранения: пользователь не найден');
            return;
        }

        // Запускаем парсинг данных
        await this.parseGameData(currentUser);

        alert('Профиль успешно сохранен!');
        this.updateConnectionStatus();
    }

    async parseGameData(user) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = 'flex';
        }

        try {
            // Используем глобальный объект парсеров
            if (window.gameParsers) {
                const results = await window.gameParsers.parseAllUserData(user);
                
                // Сохраняем результаты в localStorage
                const gameStats = JSON.parse(localStorage.getItem('gameStats')) || {};
                
                if (results.csStats && !results.csStats.error) {
                    gameStats.cs2 = this.formatCS2Stats(results.csStats);
                }
                
                if (results.bsStats && !results.bsStats.error) {
                    gameStats.bs = this.formatBSStats(results.bsStats);
                }
                
                localStorage.setItem('gameStats', JSON.stringify(gameStats));
                
                console.log('Parsing results:', results);
            } else {
                console.warn('Game parsers not available, using fallback data');
                await this.useFallbackData(user);
            }

            // Обновляем время последней синхронизации
            const lastSyncElement = document.getElementById('lastSync');
            if (lastSyncElement) {
                lastSyncElement.textContent = new Date().toLocaleString();
            }
            
        } catch (error) {
            console.error('Ошибка при парсинге данных:', error);
            await this.useFallbackData(user);
        } finally {
            if (loadingOverlay) {
                loadingOverlay.style.display = 'none';
            }
        }
    }

    formatCS2Stats(parserResult) {
        // Преобразуем данные из парсера в формат для фронтенда
        return {
            nickname: parserResult.nickname || 'Unknown',
            avg_kdr: parserResult.avgKDR?.avg || 0,
            kpr: parserResult.avgKDR?.kpr || 0,
            kills: parserResult.avgKDR?.kills || 0,
            deaths: parserResult.avgKDR?.deaths || 0,
            rating: parserResult.faRating?.rating || 0,
            hltv_rating: parserResult.faRating?.hltv || 0,
            winrate: parserResult.winrate?.percentage || 0,
            matches: parserResult.winrate?.matches || 0,
            wins: parserResult.winrate?.wins || 0,
            losses: parserResult.winrate?.losses || 0,
            elo: parserResult.elo?.current || 0,
            highest_elo: parserResult.elo?.highest || 0,
            lowest_elo: parserResult.elo?.lowest || 0,
            avg_elo: parserResult.elo?.average || 0,
            date: new Date().toISOString()
        };
    }

    formatBSStats(parserResult) {
        return {
            nickname: parserResult.nickname || 'Unknown',
            trophies: parserResult.trophies || 0,
            rank: parserResult.rank || 'N/A',
            experience: parserResult.experience || 0,
            wins_3v3: parserResult.wins3v3 || 0,
            wins_solo: parserResult.winsSolo || 0,
            wins_duo: parserResult.winsDuo || 0,
            date: new Date().toISOString()
        };
    }

    async useFallbackData(user) {
        // Заглушка для тестирования
        const gameStats = JSON.parse(localStorage.getItem('gameStats')) || {};
        
        if (user.csNick) {
            gameStats.cs2 = {
                nickname: user.csNick,
                avg_kdr: (Math.random() * 2 + 0.5).toFixed(2),
                kpr: (Math.random() * 1 + 0.5).toFixed(2),
                kills: Math.floor(Math.random() * 10000),
                deaths: Math.floor(Math.random() * 8000),
                rating: (Math.random() * 2 + 0.5).toFixed(2),
                winrate: Math.floor(Math.random() * 40 + 40),
                matches: Math.floor(Math.random() * 500 + 100),
                elo: Math.floor(Math.random() * 2000 + 1000),
                date: new Date().toISOString()
            };
        }
        
        if (user.bsNick) {
            gameStats.bs = {
                nickname: user.bsNick,
                trophies: Math.floor(Math.random() * 20000),
                rank: ['Bronze', 'Silver', 'Gold', 'Diamond'][Math.floor(Math.random() * 4)],
                experience: Math.floor(Math.random() * 50000),
                wins_3v3: Math.floor(Math.random() * 500),
                wins_solo: Math.floor(Math.random() * 300),
                wins_duo: Math.floor(Math.random() * 400),
                date: new Date().toISOString()
            };
        }
        
        localStorage.setItem('gameStats', JSON.stringify(gameStats));
    }

    updateConnectionStatus() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const gameStats = JSON.parse(localStorage.getItem('gameStats')) || {};

        // Обновляем статус CS2
        const csStatus = document.getElementById('csStatus');
        if (csStatus) {
            if (currentUser?.csNick) {
                csStatus.textContent = gameStats.cs2 ? 'Подключено' : 'Не подключено';
                csStatus.className = `status-indicator ${gameStats.cs2 ? 'connected' : 'disconnected'}`;
            } else {
                csStatus.textContent = 'Не настроено';
                csStatus.className = 'status-indicator disconnected';
            }
        }

        // Обновляем статус BS
        const bsStatus = document.getElementById('bsStatus');
        if (bsStatus) {
            if (currentUser?.bsNick) {
                bsStatus.textContent = gameStats.bs ? 'Подключено' : 'Не подключено';
                bsStatus.className = `status-indicator ${gameStats.bs ? 'connected' : 'disconnected'}`;
            } else {
                bsStatus.textContent = 'Не настроено';
                bsStatus.className = 'status-indicator disconnected';
            }
        }
    }
}

// Инициализация профиля
document.addEventListener('DOMContentLoaded', () => {
    window.profile = new ProfileManager();
});