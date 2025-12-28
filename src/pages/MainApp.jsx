import React, { useState, useEffect } from 'react';
import {
    tasks as initialTasks,
    achievements as initialAchievements,
    rewards as initialRewards,
    difficultyColors,
    typeIcons,
    platformIcons,
    calculateLevel
} from '../data';

function MainApp({ user: initialUser, onLogout }) {
    // Инициализация состояния с данными пользователя
    const [user, setUser] = useState(initialUser);
    const [taskList, setTaskList] = useState([]);
    const [achievementList, setAchievementList] = useState([]);
    const [rewardList, setRewardList] = useState([]);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [verifyingTask, setVerifyingTask] = useState(null);
    const [showConfetti, setShowConfetti] = useState(false);

    // Загрузка данных пользователя при первом рендере
    useEffect(() => {
        // Загружаем задачи
        const savedTasks = localStorage.getItem(`tasks_${user.id}`);
        if (savedTasks) {
            setTaskList(JSON.parse(savedTasks));
        } else {
            setTaskList(initialTasks);
            localStorage.setItem(`tasks_${user.id}`, JSON.stringify(initialTasks));
        }

        // Загружаем достижения
        const savedAchievements = localStorage.getItem(`achievements_${user.id}`);
        if (savedAchievements) {
            setAchievementList(JSON.parse(savedAchievements));
        } else {
            setAchievementList(initialAchievements);
            localStorage.setItem(`achievements_${user.id}`, JSON.stringify(initialAchievements));
        }

        // Загружаем награды
        const savedRewards = localStorage.getItem(`rewards_${user.id}`);
        if (savedRewards) {
            setRewardList(JSON.parse(savedRewards));
        } else {
            setRewardList(initialRewards);
            localStorage.setItem(`rewards_${user.id}`, JSON.stringify(initialRewards));
        }

        // Обновляем серию дней
        updateUserStreak();
    }, [user.id]);

    // Сохраняем данные при изменении
    useEffect(() => {
        if (taskList.length > 0) {
            localStorage.setItem(`tasks_${user.id}`, JSON.stringify(taskList));
        }
    }, [taskList, user.id]);

    useEffect(() => {
        if (achievementList.length > 0) {
            localStorage.setItem(`achievements_${user.id}`, JSON.stringify(achievementList));
        }
    }, [achievementList, user.id]);

    useEffect(() => {
        if (rewardList.length > 0) {
            localStorage.setItem(`rewards_${user.id}`, JSON.stringify(rewardList));
        }
    }, [rewardList, user.id]);

    useEffect(() => {
        localStorage.setItem('current_user', JSON.stringify(user));
    }, [user]);

    // Обновление серии дней
    const updateUserStreak = () => {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let streakDates = user.streakDates || [];
        let streakDays = user.streakDays || 1;

        if (!streakDates.includes(today)) {
            // Если вчера был вход - увеличиваем серию
            if (streakDates.includes(yesterdayStr)) {
                streakDays++;
            } else if (streakDates.length > 0) {
                // Проверяем разрыв больше 1 дня
                const lastDate = new Date(streakDates[streakDates.length - 1]);
                const daysDiff = Math.floor((new Date(today) - lastDate) / (1000 * 60 * 60 * 24));
                if (daysDiff > 1) {
                    streakDays = 1;
                    streakDates = [];
                }
            }

            streakDates.push(today);

            // Обновляем пользователя
            const updatedUser = {
                ...user,
                streakDates,
                streakDays,
                lastLogin: today,
                totalLogins: (user.totalLogins || 0) + 1
            };

            setUser(updatedUser);

            // Обновляем в общем списке пользователей
            const users = JSON.parse(localStorage.getItem('gamification_users') || '[]');
            const updatedUsers = users.map(u =>
                u.id === user.id ? updatedUser : u
            );
            localStorage.setItem('gamification_users', JSON.stringify(updatedUsers));
        }
    };

    // Расчет уровня
    const levelInfo = calculateLevel(user.experience);
    const progressPercentage = Math.min(100, levelInfo.progress);

    // Завершение задания
    const completeTask = (taskId) => {
        const task = taskList.find(t => t.id === taskId);
        if (!task || task.completed) return;

        const newExperience = user.experience + task.expReward;
        const newLevelInfo = calculateLevel(newExperience);

        const leveledUp = newLevelInfo.level > user.level;

        // Обновляем пользователя
        const updatedUser = {
            ...user,
            experience: newExperience,
            points: user.points + task.pointsReward,
            level: newLevelInfo.level,
            tasksCompleted: user.tasksCompleted + 1
        };

        setUser(updatedUser);

        // Обновляем задачу
        const updatedTasks = taskList.map(t =>
            t.id === taskId ? { ...t, completed: true } : t
        );
        setTaskList(updatedTasks);

        // Проверяем достижения
        checkAchievements(updatedUser);

        // Показываем конфетти при повышении уровня
        if (leveledUp) {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
        }

        return { leveledUp, newLevel: newLevelInfo.level };
    };

    // Проверка достижений
    const checkAchievements = (userData) => {
        const updatedAchievements = achievementList.map(achievement => {
            if (achievement.unlocked) return achievement;

            let shouldUnlock = false;
            let progress = achievement.progress;

            switch(achievement.condition) {
                case 'complete_first_task':
                    progress = Math.min(userData.tasksCompleted, 1);
                    shouldUnlock = userData.tasksCompleted >= 1;
                    break;
                case '7_day_streak':
                    progress = Math.min(userData.streakDays, 7);
                    shouldUnlock = userData.streakDays >= 7;
                    break;
                case 'complete_10_tasks':
                    progress = Math.min(userData.tasksCompleted, 10);
                    shouldUnlock = userData.tasksCompleted >= 10;
                    break;
                case 'reach_level_5':
                    progress = Math.min(userData.level, 5);
                    shouldUnlock = userData.level >= 5;
                    break;
                case 'earn_1000_points':
                    progress = Math.min(userData.points, 1000);
                    shouldUnlock = userData.points >= 1000;
                    break;
                default:
                    shouldUnlock = false;
            }

            if (shouldUnlock) {
                // Начисляем бонусные баллы
                setUser(prev => ({
                    ...prev,
                    points: prev.points + achievement.points,
                    achievementsUnlocked: (prev.achievementsUnlocked || 0) + 1
                }));
            }

            return {
                ...achievement,
                unlocked: shouldUnlock,
                progress
            };
        });

        setAchievementList(updatedAchievements);
    };

    // Покупка награды
    const claimReward = (rewardId) => {
        const reward = rewardList.find(r => r.id === rewardId);
        if (!reward || reward.claimed || user.points < reward.cost) {
            alert('Недостаточно баллов или награда уже получена!');
            return false;
        }

        // Списываем баллы
        setUser(prev => ({ ...prev, points: prev.points - reward.cost }));

        // Отмечаем награду как полученную
        const updatedRewards = rewardList.map(r =>
            r.id === rewardId ? { ...r, claimed: true } : r
        );
        setRewardList(updatedRewards);

        alert(`🎁 Вы получили награду: "${reward.name}"!`);
        return true;
    };

    // Работа с внешними задачами
    const handleExternalTask = (task) => {
        window.open(task.externalLink, '_blank', 'noopener,noreferrer');
        setVerifyingTask(task);
    };

    const handleVerification = () => {
        if (!verifyingTask) return;

        const result = completeTask(verifyingTask.id);
        setVerifyingTask(null);

        if (result?.leveledUp) {
            alert(`✅ Задание выполнено! Вы получили ${verifyingTask.expReward} опыта и повысили уровень до ${result.newLevel}!`);
        } else {
            alert(`✅ Задание выполнено! Вы получили ${verifyingTask.expReward} опыта и ${verifyingTask.pointsReward} баллов.`);
        }
    };

    // Смена имени пользователя
    const changeUserName = () => {
        const newName = prompt('Введите ваше имя:', user.name);
        if (newName && newName.trim() !== '') {
            setUser(prev => ({ ...prev, name: newName.trim() }));

            // Обновляем в общем списке
            const users = JSON.parse(localStorage.getItem('gamification_users') || '[]');
            const updatedUsers = users.map(u =>
                u.id === user.id ? { ...u, name: newName.trim() } : u
            );
            localStorage.setItem('gamification_users', JSON.stringify(updatedUsers));
        }
    };

    // Сброс прогресса
    const resetProgress = () => {
        if (window.confirm('Вы уверены, что хотите сбросить весь прогресс?')) {
            setUser({
                ...user,
                experience: 0,
                level: 1,
                points: 100,
                tasksCompleted: 0,
                achievementsUnlocked: 0,
                streakDays: 1,
                streakDates: [new Date().toISOString().split('T')[0]]
            });
            setTaskList(initialTasks);
            setAchievementList(initialAchievements.map(a => ({ ...a, unlocked: false })));
            setRewardList(initialRewards.map(r => ({ ...r, claimed: false })));
        }
    };

    // Рендер контента
    const renderContent = () => {
        switch(activeTab) {
            case 'dashboard':
                return (
                    <Dashboard
                        user={user}
                        levelInfo={levelInfo}
                        progressPercentage={progressPercentage}
                        achievements={achievementList}
                        changeUserName={changeUserName}
                        resetProgress={resetProgress}
                    />
                );
            case 'tasks':
                return (
                    <Tasks
                        tasks={taskList}
                        handleExternalTask={handleExternalTask}
                        difficultyColors={difficultyColors}
                        typeIcons={typeIcons}
                        platformIcons={platformIcons}
                    />
                );
            case 'achievements':
                return <Achievements achievements={achievementList} />;
            case 'rewards':
                return (
                    <Rewards
                        rewards={rewardList}
                        userPoints={user.points}
                        claimReward={claimReward}
                    />
                );
            case 'profile':
                return <Profile user={user} onLogout={onLogout} />;
            default:
                return (
                    <Dashboard
                        user={user}
                        levelInfo={levelInfo}
                        progressPercentage={progressPercentage}
                        achievements={achievementList}
                        changeUserName={changeUserName}
                        resetProgress={resetProgress}
                    />
                );
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
            {/* Конфетти */}
            {showConfetti && (
                <div className="fixed inset-0 z-50 pointer-events-none">
                    {[...Array(150)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-2 h-2 animate-bounce"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'][Math.floor(Math.random() * 4)],
                                borderRadius: '50%',
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${Math.random() * 2 + 1}s`
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Header */}
            <header className="bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="mb-4 md:mb-0">
                            <h1 className="text-2xl md:text-3xl font-bold flex items-center">
                                <i className="fas fa-gamepad mr-3"></i>
                                {user.name ? `Привет, ${user.name.split(' ')[0]}!` : 'Система геймификации'}
                            </h1>
                            <p className="text-blue-100 text-sm mt-1">
                                {new Date().toLocaleDateString('ru-RU', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>

                        <div className="flex items-center space-x-2">
                            <div className="hidden md:block text-right">
                                <p className="font-semibold">{user.name || user.username}</p>
                                <div className="flex items-center text-sm">
                  <span className="bg-blue-800 px-2 py-1 rounded mr-2">
                    Уровень {user.level}
                  </span>
                                    <span className="text-yellow-300">
                    <i className="fas fa-coins mr-1"></i>
                                        {user.points}
                  </span>
                                </div>
                            </div>
                            <button
                                onClick={() => setActiveTab('profile')}
                                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow hover:shadow-lg transition-shadow"
                                title="Профиль"
                            >
                                <i className="fas fa-user text-blue-600 text-lg"></i>
                            </button>
                            <button
                                onClick={onLogout}
                                className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center shadow hover:shadow-lg transition-shadow"
                                title="Выйти"
                            >
                                <i className="fas fa-sign-out-alt text-white text-lg"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation */}
            <nav className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4">
                    <div className="flex flex-wrap justify-center md:justify-start space-x-0 md:space-x-1">
                        {[
                            { id: 'dashboard', icon: 'chart-line', label: 'Главная' },
                            { id: 'tasks', icon: 'tasks', label: 'Задания' },
                            { id: 'achievements', icon: 'trophy', label: 'Достижения' },
                            { id: 'rewards', icon: 'gift', label: 'Награды' },
                            { id: 'profile', icon: 'user', label: 'Профиль' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center px-4 py-3 font-medium transition-colors ${
                                    activeTab === tab.id
                                        ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                        : 'text-gray-600 hover:text-blue-500 hover:bg-blue-50'
                                }`}
                            >
                                <i className={`fas fa-${tab.icon} mr-2`}></i>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-6">
                {renderContent()}
            </main>

            {/* Модальное окно подтверждения */}
            {verifyingTask && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center mb-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                                    <i className="fas fa-question-circle text-blue-600 text-xl"></i>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">Вы выполнили задание?</h3>
                                    <p className="text-gray-600">Подтвердите, что решили задачу на внешней платформе</p>
                                </div>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4 mb-4">
                                <h4 className="font-bold text-gray-800">{verifyingTask.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{verifyingTask.description}</p>
                                <div className="mt-2 flex items-center text-sm">
                  <span className="text-green-600 font-medium mr-3">
                    <i className="fas fa-bolt mr-1"></i>
                    +{verifyingTask.expReward} опыта
                  </span>
                                    <span className="text-yellow-600 font-medium">
                    <i className="fas fa-coins mr-1"></i>
                    +{verifyingTask.pointsReward} баллов
                  </span>
                                </div>
                            </div>

                            <div className="text-sm text-gray-600 mb-6">
                                <i className="fas fa-info-circle text-blue-500 mr-2"></i>
                                {verifyingTask.verificationHint}
                            </div>

                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => setVerifyingTask(null)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                                >
                                    Отмена
                                </button>
                                <button
                                    onClick={handleVerification}
                                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
                                >
                                    Да, я выполнил задание
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-6 mt-8">
                <div className="container mx-auto px-4">
                    <div className="text-center">
                        <p className="text-xl font-bold mb-2">🎮 Система геймификации обучения</p>
                        <p className="text-gray-400">
                            Регистрация пользователей • Индивидуальный прогресс • Сохранение данных
                        </p>
                        <div className="mt-4 text-sm text-gray-500">
                            <p>Дней подряд: {user.streakDays} • Заданий: {user.tasksCompleted} • Уровень: {user.level}</p>
                            <p className="mt-1">Пользователь: {user.name || user.username}</p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// Компоненты (Dashboard, Tasks, Achievements, Rewards, Profile)
// Используйте те же компоненты, что у вас уже работали, но:
// 1. Добавьте импорт useNavigate в начале файла
// 2. Добавьте компонент Profile (см. ниже)

// Компонент Profile
function Profile({ user, onLogout }) {
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Ваш профиль</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">Основная информация</h3>
                            <div className="space-y-3">
                                <div className="flex items-center">
                                    <span className="w-32 text-gray-600 font-medium">Имя:</span>
                                    <span className="font-medium text-lg">{user.name || 'Не указано'}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="w-32 text-gray-600 font-medium">Username:</span>
                                    <span className="font-medium text-blue-600">@{user.username || 'не указан'}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="w-32 text-gray-600 font-medium">Email:</span>
                                    <span className="font-medium">{user.email || 'Не указан'}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="w-32 text-gray-600 font-medium">Дата регистрации:</span>
                                    <span className="font-medium">{user.createdAt ? formatDate(user.createdAt) : 'Неизвестно'}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="w-32 text-gray-600 font-medium">Последний вход:</span>
                                    <span className="font-medium">{user.lastLogin ? formatDate(user.lastLogin) : 'Сейчас'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                        <div className="text-center">
                            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                <i className="fas fa-user-graduate text-white text-3xl"></i>
                            </div>
                            <h4 className="font-bold text-gray-800 text-xl">{user.name || user.username}</h4>
                            <p className="text-gray-600 mt-1">@{user.username || 'student'}</p>
                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">ID:</span>
                                    <span className="font-mono text-sm text-gray-800">{user.id.substring(0, 8)}...</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Всего входов:</span>
                                    <span className="font-bold text-blue-600">{user.totalLogins || 1}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Статистика обучения</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
                        <div className="text-2xl font-bold text-blue-600">{user.level}</div>
                        <div className="text-sm text-gray-600">Уровень</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
                        <div className="text-2xl font-bold text-green-600">{user.experience}</div>
                        <div className="text-sm text-gray-600">Опыт</div>
                    </div>
                    <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg p-4">
                        <div className="text-2xl font-bold text-yellow-600">{user.points}</div>
                        <div className="text-sm text-gray-600">Баллы</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4">
                        <div className="text-2xl font-bold text-purple-600">{user.streakDays}</div>
                        <div className="text-sm text-gray-600">Дней подряд</div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">История активности (последние 7 дней)</h3>
                {user.streakDates && user.streakDates.length > 0 ? (
                    <div className="space-y-2">
                        {[...user.streakDates].reverse().slice(0, 7).map((date, index) => (
                            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100">
                                <div className="flex items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                                        index === 0 ? 'bg-green-100' : 'bg-blue-100'
                                    }`}>
                                        <i className={`fas fa-calendar-day ${index === 0 ? 'text-green-600' : 'text-blue-600'}`}></i>
                                    </div>
                                    <div>
                                        <span className="font-medium">{new Date(date).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                                        <span className="text-gray-500 text-sm ml-2">{new Date(date).getFullYear()}</span>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm ${
                                    index === 0 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                                }`}>
                  {index === 0 ? 'Сегодня' : 'Активен'}
                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">Пока нет данных об активности</p>
                )}
            </div>

            <div className="text-center space-y-4">
                <div className="text-sm text-gray-600">
                    <i className="fas fa-info-circle mr-2"></i>
                    Все данные сохраняются локально в вашем браузере
                </div>
                <button
                    onClick={onLogout}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:shadow-lg font-medium transition-all"
                >
                    <i className="fas fa-sign-out-alt mr-2"></i>
                    Выйти из системы
                </button>
            </div>
        </div>
    );
}

// Dashboard Component (используйте ваш существующий код)
// Tasks Component (используйте ваш существующий код)
// Achievements Component (используйте ваш существующий код)
// Rewards Component (используйте ваш существующий код)

// Для экономии места, здесь только Dashboard, остальные аналогично
function Dashboard({ user, levelInfo, progressPercentage, achievements, changeUserName, resetProgress }) {
    const completedAchievements = achievements.filter(a => a.unlocked).length;
    const totalAchievements = achievements.length;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Ваш прогресс</h2>
                        <p className="text-gray-600 mt-1">Система уровней: 10×N опыта суммарно</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <div className="flex items-center space-x-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600">{user.level}</div>
                                <div className="text-sm text-gray-500">Уровень</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-green-600">{user.experience}</div>
                                <div className="text-sm text-gray-500">Опыт</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-yellow-600">{user.points}</div>
                                <div className="text-sm text-gray-500">Баллы</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-gray-700">Прогресс уровня</h3>
                        <span className="text-sm text-gray-600">
              Уровень {user.level} → {user.level + 1}
            </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full transition-all duration-500"
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                        {levelInfo.expToNextLevel > 0 ? (
                            <p>До уровня {user.level + 1} нужно еще {levelInfo.expToNextLevel} опыта</p>
                        ) : (
                            <p className="text-green-600 font-medium">🎉 Готово к повышению уровня!</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow p-6">
                    <div className="flex items-center">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
                            <i className="fas fa-tasks text-white text-xl"></i>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-800">{user.tasksCompleted}</div>
                            <div className="text-gray-600">Заданий выполнено</div>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl shadow p-6">
                    <div className="flex items-center">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4">
                            <i className="fas fa-fire text-white text-xl"></i>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-800">{user.streakDays}</div>
                            <div className="text-gray-600">Дней подряд</div>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl shadow p-6">
                    <div className="flex items-center">
                        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mr-4">
                            <i className="fas fa-trophy text-white text-xl"></i>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-800">{completedAchievements}/{totalAchievements}</div>
                            <div className="text-gray-600">Достижений</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Управление аккаунтом</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                        onClick={changeUserName}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg hover:shadow-lg transition-shadow text-left"
                    >
                        <i className="fas fa-user-edit text-xl mb-2"></i>
                        <div className="font-bold">Сменить имя</div>
                        <div className="text-sm opacity-90">Изменить отображаемое имя</div>
                    </button>
                    <button
                        onClick={resetProgress}
                        className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg hover:shadow-lg transition-shadow text-left"
                    >
                        <i className="fas fa-redo text-xl mb-2"></i>
                        <div className="font-bold">Сбросить прогресс</div>
                        <div className="text-sm opacity-90">Начать обучение заново</div>
                    </button>
                </div>
            </div>
        </div>
    );
}

// Добавьте остальные компоненты (Tasks, Achievements, Rewards) из вашего рабочего кода
function Tasks({ tasks, handleExternalTask, difficultyColors, typeIcons, platformIcons }) {
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Задания</h2>
                        <p className="text-gray-600">Реальные задачи с внешних платформ</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <div className="bg-gradient-to-r from-blue-100 to-purple-100 px-6 py-3 rounded-lg border border-blue-200">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-800">{completedTasks}/{totalTasks}</div>
                                <div className="text-sm text-blue-700">заданий завершено</div>
                                <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                                        style={{ width: `${completionPercentage}%` }}
                                    ></div>
                                </div>
                                <div className="text-xs text-blue-700 mt-1">{completionPercentage}% завершено</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {tasks.map(task => (
                        <div
                            key={task.id}
                            className={`border rounded-xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                                task.completed ? 'bg-gray-50 border-gray-300' : 'bg-white border-gray-200'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[task.difficulty]}`}>
                      {task.difficulty === 'easy' ? 'Легко' :
                          task.difficulty === 'medium' ? 'Средне' : 'Сложно'}
                    </span>
                                        <span className="mx-2 text-gray-400">•</span>
                                        <span className="text-sm text-gray-600">{task.timeEstimate}</span>
                                        <span className="mx-2 text-gray-400">•</span>
                                        <span className="text-sm font-medium text-gray-700">
                      <i className={`${platformIcons[task.platform]} mr-1`}></i>
                                            {task.platform}
                    </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">{task.title}</h3>
                                    <p className="text-gray-600 mb-3">{task.description}</p>

                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {task.tags && task.tags.map((tag, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium">
                        {tag}
                      </span>
                                        ))}
                                    </div>
                                </div>

                                <div className={`ml-4 w-12 h-12 rounded-full flex items-center justify-center ${
                                    task.completed ? 'bg-green-100' : 'bg-blue-100'
                                }`}>
                                    <i className={`${typeIcons[task.type]} ${task.completed ? 'text-green-600 text-lg' : 'text-blue-600 text-lg'}`}></i>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mb-5">
                                <div className="flex items-center space-x-6">
                                    <div className="flex items-center">
                                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2">
                                            <i className="fas fa-bolt text-green-600"></i>
                                        </div>
                                        <div>
                                            <div className="text-lg font-bold text-green-700">+{task.expReward}</div>
                                            <div className="text-xs text-gray-500">опыта</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                        <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-2">
                                            <i className="fas fa-coins text-yellow-600"></i>
                                        </div>
                                        <div>
                                            <div className="text-lg font-bold text-yellow-700">+{task.pointsReward}</div>
                                            <div className="text-xs text-gray-500">баллов</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleExternalTask(task)}
                                disabled={task.completed}
                                className={`w-full py-3 rounded-lg font-medium transition-all duration-300 ${
                                    task.completed
                                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg hover:-translate-y-0.5'
                                }`}
                            >
                                {task.completed ? (
                                    <>
                                        <i className="fas fa-check-circle mr-2"></i>
                                        Задание выполнено
                                        <span className="ml-2 text-green-600">
                      (+{task.expReward} опыта получено)
                    </span>
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-external-link-alt mr-2"></i>
                                        Решить на {task.platform}
                                    </>
                                )}
                            </button>

                            {task.completed && (
                                <div className="mt-3 text-center text-sm text-green-600">
                                    <i className="fas fa-check-circle mr-1"></i>
                                    Выполнено • {new Date().toLocaleDateString('ru-RU')}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Как работает система заданий?</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                            <i className="fas fa-external-link-alt text-blue-600 text-2xl"></i>
                        </div>
                        <h4 className="font-bold text-gray-800 mb-2">1. Выберите задание</h4>
                        <p className="text-gray-600 text-sm">
                            Нажмите "Решить на платформе" для перехода к реальной задаче
                        </p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                            <i className="fas fa-code text-green-600 text-2xl"></i>
                        </div>
                        <h4 className="font-bold text-gray-800 mb-2">2. Решите задачу</h4>
                        <p className="text-gray-600 text-sm">
                            Решите задачу на внешней платформе (Codeforces, LeetCode и др.)
                        </p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                            <i className="fas fa-trophy text-yellow-600 text-2xl"></i>
                        </div>
                        <h4 className="font-bold text-gray-800 mb-2">3. Получите награду</h4>
                        <p className="text-gray-600 text-sm">
                            Вернитесь и подтвердите выполнение для получения опыта и баллов
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
function Achievements({ achievements }) {
    const completed = achievements.filter(a => a.unlocked).length;
    const total = achievements.length;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Группируем достижения по статусу
    const unlockedAchievements = achievements.filter(a => a.unlocked);
    const lockedAchievements = achievements.filter(a => !a.unlocked);

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Достижения</h2>
                        <p className="text-gray-600">Ваш прогресс в выполнении целей</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <div className="bg-gradient-to-r from-yellow-100 to-orange-100 px-6 py-3 rounded-lg border border-yellow-200">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-yellow-800">{completed}/{total}</div>
                                <div className="text-sm text-yellow-700">достижений разблокировано</div>
                                <div className="w-full bg-yellow-200 rounded-full h-2 mt-2">
                                    <div
                                        className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full"
                                        style={{ width: `${completionPercentage}%` }}
                                    ></div>
                                </div>
                                <div className="text-xs text-yellow-700 mt-1">{completionPercentage}% завершено</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Разблокированные достижения */}
                {unlockedAchievements.length > 0 && (
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                            <i className="fas fa-unlock text-green-600 mr-2"></i>
                            Разблокированные достижения ({unlockedAchievements.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {unlockedAchievements.map(achievement => (
                                <AchievementCard key={achievement.id} achievement={achievement} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Заблокированные достижения */}
                {lockedAchievements.length > 0 && (
                    <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                            <i className="fas fa-lock text-gray-400 mr-2"></i>
                            Заблокированные достижения ({lockedAchievements.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {lockedAchievements.map(achievement => (
                                <AchievementCard key={achievement.id} achievement={achievement} />
                            ))}
                        </div>
                    </div>
                )}

                {achievements.length === 0 && (
                    <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fas fa-trophy text-gray-400 text-2xl"></i>
                        </div>
                        <p className="text-gray-500">Пока нет достижений</p>
                    </div>
                )}
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Как получить достижения?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="flex items-start">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                                <i className="fas fa-check-circle text-green-600"></i>
                            </div>
                            <div>
                                <p className="font-medium">Выполняйте задания</p>
                                <p className="text-sm text-gray-600">Каждое задание приближает к новым достижениям</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-1">
                                <i className="fas fa-calendar text-blue-600"></i>
                            </div>
                            <div>
                                <p className="font-medium">Учитесь регулярно</p>
                                <p className="text-sm text-gray-600">Серия дней активности открывает достижения</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-1">
                                <i className="fas fa-arrow-up text-red-600"></i>
                            </div>
                            <div>
                                <p className="font-medium">Повышайте уровень</p>
                                <p className="text-sm text-gray-600">Достижения за повышение уровня</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-1">
                                <i className="fas fa-coins text-purple-600"></i>
                            </div>
                            <div>
                                <p className="font-medium">Копите баллы</p>
                                <p className="text-sm text-gray-600">Достижения за накопленные баллы</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Вспомогательный компонент карточки достижения
function AchievementCard({ achievement }) {
    return (
        <div
            className={`border-2 rounded-xl p-5 transition-all duration-300 hover:-translate-y-1 ${
                achievement.unlocked
                    ? 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-sm'
                    : 'border-gray-200 bg-white opacity-80'
            }`}
        >
            <div className="flex items-start mb-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center mr-4 ${
                    achievement.unlocked
                        ? 'bg-gradient-to-r from-yellow-200 to-orange-200 shadow-sm'
                        : 'bg-gray-100'
                }`}>
                    <i className={`${achievement.icon} ${
                        achievement.unlocked ? 'text-yellow-600 text-xl' : 'text-gray-400 text-xl'
                    }`}></i>
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="font-bold text-gray-800 text-lg">{achievement.title}</h3>
                        {achievement.unlocked && (
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                <i className="fas fa-check mr-1"></i>
                Получено
              </span>
                        )}
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{achievement.description}</p>
                </div>
            </div>

            <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Прогресс</span>
                    <span>{achievement.progress}/{achievement.total}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                            achievement.unlocked
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                                : 'bg-gradient-to-r from-blue-500 to-purple-500'
                        }`}
                        style={{ width: `${(achievement.progress / achievement.total) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <div className="text-yellow-600 font-semibold">
                    <i className="fas fa-coins mr-1"></i>
                    +{achievement.points} баллов
                </div>
                <div className={`text-sm px-3 py-1 rounded-full font-medium ${
                    achievement.unlocked
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                }`}>
                    {achievement.unlocked ? 'Разблокировано' : 'В процессе'}
                </div>
            </div>
        </div>
    );
}
function Rewards({ rewards, userPoints, claimReward }) {
    const affordableRewards = rewards.filter(r => !r.claimed && userPoints >= r.cost).length;
    const totalRewards = rewards.length;
    const claimedRewards = rewards.filter(r => r.claimed).length;
    const claimedPercentage = totalRewards > 0 ? Math.round((claimedRewards / totalRewards) * 100) : 0;

    // Группируем награды по категориям
    const affordableRewardsList = rewards.filter(r => !r.claimed && userPoints >= r.cost);
    const expensiveRewardsList = rewards.filter(r => !r.claimed && userPoints < r.cost);
    const claimedRewardsList = rewards.filter(r => r.claimed);

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Награды</h2>
                        <p className="text-gray-600">Обменивайте баллы на ценные призы</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <div className="bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 px-6 py-3 rounded-lg">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-800">{userPoints}</div>
                                <div className="text-sm text-green-700">ваших баллов</div>
                                <div className="text-xs text-green-600 mt-1">
                                    {affordableRewards} из {totalRewards} наград доступно
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Доступные награды */}
                {affordableRewardsList.length > 0 && (
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                            <i className="fas fa-shopping-cart text-green-600 mr-2"></i>
                            Доступные для покупки ({affordableRewardsList.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {affordableRewardsList.map(reward => (
                                <RewardCard
                                    key={reward.id}
                                    reward={reward}
                                    userPoints={userPoints}
                                    claimReward={claimReward}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Недоступные награды */}
                {expensiveRewardsList.length > 0 && (
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                            <i className="fas fa-lock text-gray-400 mr-2"></i>
                            Недоступные награды ({expensiveRewardsList.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {expensiveRewardsList.map(reward => (
                                <RewardCard
                                    key={reward.id}
                                    reward={reward}
                                    userPoints={userPoints}
                                    claimReward={claimReward}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Полученные награды */}
                {claimedRewardsList.length > 0 && (
                    <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                            <i className="fas fa-check-circle text-blue-600 mr-2"></i>
                            Полученные награды ({claimedRewardsList.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {claimedRewardsList.map(reward => (
                                <RewardCard
                                    key={reward.id}
                                    reward={reward}
                                    userPoints={userPoints}
                                    claimReward={claimReward}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {rewards.length === 0 && (
                    <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fas fa-gift text-gray-400 text-2xl"></i>
                        </div>
                        <p className="text-gray-500">Пока нет наград</p>
                    </div>
                )}
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Как получить больше баллов?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                <i className="fas fa-tasks text-blue-600 text-lg"></i>
                            </div>
                            <div>
                                <p className="font-medium">Выполняйте задания</p>
                                <p className="text-sm text-gray-600">Каждое задание дает баллы</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-green-600 font-bold">+10-60 баллов</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center mb-3">
                            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                                <i className="fas fa-trophy text-yellow-600 text-lg"></i>
                            </div>
                            <div>
                                <p className="font-medium">Открывайте достижения</p>
                                <p className="text-sm text-gray-600">Бонусные баллы за достижения</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-green-600 font-bold">+50-200 баллов</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center mb-3">
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                                <i className="fas fa-fire text-orange-600 text-lg"></i>
                            </div>
                            <div>
                                <p className="font-medium">Учитесь ежедневно</p>
                                <p className="text-sm text-gray-600">Бонус за серию дней</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-green-600 font-bold">+20 баллов/день</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center mb-3">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-3">
                                <i className="fas fa-star text-green-600 text-lg"></i>
                            </div>
                            <div>
                                <p className="font-medium">Решайте сложные задачи</p>
                                <p className="text-sm text-gray-600">Больше баллов за сложность</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-green-600 font-bold">x1.5-3 множитель</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                    <div className="flex items-center">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                            <i className="fas fa-lightbulb text-green-600"></i>
                        </div>
                        <div>
                            <p className="font-medium text-gray-800">Совет по экономии баллов</p>
                            <p className="text-sm text-gray-600">
                                Накапливайте баллы для дорогих наград — они дают больше преимуществ!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Вспомогательный компонент карточки награды
function RewardCard({ reward, userPoints, claimReward }) {
    const canAfford = !reward.claimed && userPoints >= reward.cost;
    const pointsNeeded = reward.cost - userPoints;

    return (
        <div
            className={`border rounded-xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                reward.claimed
                    ? 'bg-gray-50 border-gray-300'
                    : canAfford
                        ? 'bg-gradient-to-br from-white to-green-50 border-green-200'
                        : 'bg-white border-gray-200'
            }`}
        >
            <div className="flex justify-center mb-4">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-md ${
                    reward.claimed
                        ? 'bg-gray-300'
                        : canAfford
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg'
                            : 'bg-gray-300'
                }`}>
                    <i className={`${reward.icon} ${
                        reward.claimed ? 'text-gray-500 text-3xl' :
                            canAfford ? 'text-white text-3xl' : 'text-gray-500 text-3xl'
                    }`}></i>
                </div>
            </div>

            <h3 className="text-lg font-bold text-center text-gray-800 mb-2">{reward.name}</h3>
            <p className="text-gray-600 text-center text-sm mb-4">{reward.description}</p>

            <div className="text-center mb-6">
                <div className={`text-2xl font-bold ${
                    reward.claimed ? 'text-gray-500' :
                        canAfford ? 'text-green-600' : 'text-gray-400'
                }`}>
                    {reward.cost}
                </div>
                <div className="text-sm text-gray-500">баллов</div>
                {!canAfford && !reward.claimed && (
                    <div className="text-xs text-red-500 mt-1">
                        Не хватает {pointsNeeded} баллов
                    </div>
                )}
            </div>

            <button
                onClick={() => claimReward(reward.id)}
                disabled={reward.claimed || !canAfford}
                className={`w-full py-3 rounded-lg font-medium transition-all duration-300 ${
                    reward.claimed
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : canAfford
                            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg hover:-translate-y-0.5'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
            >
                {reward.claimed ? (
                    <>
                        <i className="fas fa-check-circle mr-2"></i>
                        Получено
                    </>
                ) : canAfford ? (
                    <>
                        <i className="fas fa-shopping-cart mr-2"></i>
                        Получить награду
                    </>
                ) : (
                    <>
                        <i className="fas fa-lock mr-2"></i>
                        Недоступно
                    </>
                )}
            </button>

            {!reward.claimed && canAfford && (
                <div className="text-center text-green-600 text-sm mt-3">
                    <i className="fas fa-check-circle mr-1"></i>
                    Доступно для покупки
                </div>
            )}

            {reward.claimed && (
                <div className="text-center text-blue-600 text-sm mt-3">
                    <i className="fas fa-check-circle mr-1"></i>
                    Получено ранее
                </div>
            )}
        </div>
    );
}
export default MainApp;