// data.js - Исправленная версия

// СИСТЕМА УРОВНЕЙ: Уровень N требует 10*N опыта (СУММАРНО)
// Уровень 1: 10 опыта
// Уровень 2: 20 опыта (всего 30)
// Уровень 3: 30 опыта (всего 60)
// Уровень 4: 40 опыта (всего 100)
export const calculateLevel = (experience) => {
    let level = 1;
    let requiredExp = 10;
    let totalExpNeeded = 10;

    // Вычисляем текущий уровень
    while (experience >= totalExpNeeded && level < 100) {
        level++;
        requiredExp = 10 * level;
        totalExpNeeded += requiredExp;
    }

    // Если уровень 1
    if (level === 1) {
        return {
            level: 1,
            currentExpInLevel: experience,
            expToNextLevel: 10 - experience,
            expForNextLevel: 10,
            progress: (experience / 10) * 100
        };
    }

    // Для уровней > 1
    const prevTotalExp = totalExpNeeded - requiredExp;
    const expInCurrentLevel = experience - prevTotalExp;
    const expForNextLevel = 10 * (level + 1);
    const progress = Math.min(100, (expInCurrentLevel / expForNextLevel) * 100);

    return {
        level,
        currentExpInLevel: expInCurrentLevel,
        expToNextLevel: expForNextLevel - expInCurrentLevel,
        expForNextLevel,
        progress
    };
};

// Базовые данные пользователя
export const userData = {
    id: "1",
    name: "Алексей Петров",
    email: "demo@test.com",
    username: "alex_demo",
    experience: 0,
    level: 1,
    points: 100,
    tasksCompleted: 0,
    achievementsUnlocked: 0,
    streakDays: 1,
    streakDates: [new Date().toISOString().split('T')[0]],
    totalLogins: 1,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
};

// Реальные задачи с интеграцией внешних платформ
export const tasks = [
    {
        id: 1,
        title: "ICPC: Задача A+B",
        description: "Решите классическую задачу A+B Problem на Codeforces",
        type: "practice",
        platform: "Codeforces",
        difficulty: "easy",
        expReward: 10,
        pointsReward: 25,
        completed: false,
        externalLink: "https://codeforces.com/problemset/problem/1/A",
        verificationHint: "Пришлите скриншот с 'Accepted' решением",
        tags: ["математика", "ввод-вывод"],
        timeEstimate: "15 мин"
    },
    {
        id: 2,
        title: "LeetCode: Two Sum",
        description: "Найдите два числа, сумма которых равна target",
        type: "algorithm",
        platform: "LeetCode",
        difficulty: "medium",
        expReward: 15,
        pointsReward: 35,
        completed: false,
        externalLink: "https://leetcode.com/problems/two-sum/",
        verificationHint: "Скопируйте ссылку на ваше решение",
        tags: ["массивы", "хеш-таблица"],
        timeEstimate: "30 мин"
    },
    {
        id: 3,
        title: "Stepik: Основы Python",
        description: "Пройдите первый модуль интерактивного курса",
        type: "lecture",
        platform: "Stepik",
        difficulty: "easy",
        expReward: 12,
        pointsReward: 30,
        completed: false,
        externalLink: "https://stepik.org/course/67/promo",
        verificationHint: "Пришлите скриншот завершенного урока",
        tags: ["python", "основы"],
        timeEstimate: "45 мин"
    },
    {
        id: 4,
        title: "CodeWars: 8 kyu задача",
        description: "Решите задачу 8 уровня сложности",
        type: "practice",
        platform: "CodeWars",
        difficulty: "easy",
        expReward: 8,
        pointsReward: 20,
        completed: false,
        externalLink: "https://www.codewars.com/kata/search/javascript?q=&r[]=-8",
        verificationHint: "Пришлите ссылку на решение",
        tags: ["алгоритмы", "практика"],
        timeEstimate: "20 мин"
    },
    {
        id: 5,
        title: "HackerRank: Сортировка",
        description: "Решите задачу на сортировку массивов",
        type: "algorithm",
        platform: "HackerRank",
        difficulty: "medium",
        expReward: 18,
        pointsReward: 40,
        completed: false,
        externalLink: "https://www.hackerrank.com/challenges/arrays-ds",
        verificationHint: "Скриншот с пройденными тестами",
        tags: ["сортировка", "массивы"],
        timeEstimate: "40 мин"
    },
    {
        id: 6,
        title: "ICPC: Динамическое программирование",
        description: "Задача на ДП из архива ICPC",
        type: "challenge",
        platform: "Codeforces",
        difficulty: "hard",
        expReward: 25,
        pointsReward: 60,
        completed: false,
        externalLink: "https://codeforces.com/problemset/problem/455/A",
        verificationHint: "Скриншот с вердиктом",
        tags: ["ДП", "сложная"],
        timeEstimate: "60 мин"
    }
];

// Достижения с реальными условиями
export const achievements = [
    {
        id: 1,
        title: "Первый шаг",
        description: "Выполните первое задание",
        icon: "fa-solid fa-star",
        unlocked: false,
        points: 50,
        condition: "complete_first_task",
        progress: 0,
        total: 1
    },
    {
        id: 2,
        title: "Неделя обучения",
        description: "Учитесь 7 дней подряд",
        icon: "fa-solid fa-calendar",
        unlocked: false,
        points: 100,
        condition: "7_day_streak",
        progress: 1,
        total: 7
    },
    {
        id: 3,
        title: "Мастер практики",
        description: "Выполните 10 заданий",
        icon: "fa-solid fa-code",
        unlocked: false,
        points: 150,
        condition: "complete_10_tasks",
        progress: 0,
        total: 10
    },
    {
        id: 4,
        title: "Эксперт ICPC",
        description: "Решите 5 задач на Codeforces",
        icon: "fa-solid fa-trophy",
        unlocked: false,
        points: 200,
        condition: "solve_5_cf",
        progress: 0,
        total: 5
    },
    {
        id: 5,
        title: "Уровень 5",
        description: "Достигните 5 уровня",
        icon: "fa-solid fa-arrow-up",
        unlocked: false,
        points: 120,
        condition: "reach_level_5",
        progress: 1,
        total: 5
    },
    {
        id: 6,
        title: "1000 баллов",
        description: "Накопите 1000 баллов",
        icon: "fa-solid fa-coins",
        unlocked: false,
        points: 180,
        condition: "earn_1000_points",
        progress: 100,
        total: 1000
    }
];

// Награды с реальной стоимостью
export const rewards = [
    {
        id: 1,
        name: "Сертификат новичка",
        description: "Сертификат об окончании базового курса",
        cost: 100,
        claimed: false,
        icon: "fa-solid fa-certificate",
        category: "certificate"
    },
    {
        id: 2,
        name: "Премиум доступ",
        description: "Доступ к дополнительным материалам на 1 месяц",
        cost: 300,
        claimed: false,
        icon: "fa-solid fa-crown",
        category: "premium"
    },
    {
        id: 3,
        name: "Мастер-класс",
        description: "Участие в мастер-классе от эксперта",
        cost: 500,
        claimed: false,
        icon: "fa-solid fa-chalkboard-teacher",
        category: "event"
    },
    {
        id: 4,
        name: "Стажировка",
        description: "Приоритетное рассмотрение для стажировки",
        cost: 1000,
        claimed: false,
        icon: "fa-solid fa-briefcase",
        category: "career"
    },
    {
        id: 5,
        name: "Персональный ментор",
        description: "3 сессии с персональным ментором",
        cost: 800,
        claimed: false,
        icon: "fa-solid fa-user-graduate",
        category: "mentoring"
    },
    {
        id: 6,
        name: "Книга по алгоритмам",
        description: "Электронная книга по алгоритмам",
        cost: 150,
        claimed: false,
        icon: "fa-solid fa-book",
        category: "material"
    }
];

// Цвета для сложности
export const difficultyColors = {
    easy: "bg-green-100 text-green-800 border-green-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    hard: "bg-red-100 text-red-800 border-red-200"
};

// Иконки для типов заданий
export const typeIcons = {
    lecture: "fa-solid fa-book-open text-blue-500",
    practice: "fa-solid fa-code text-green-500",
    algorithm: "fa-solid fa-cogs text-purple-500",
    challenge: "fa-solid fa-trophy text-yellow-500",
    project: "fa-solid fa-laptop-code text-indigo-500"
};

// Иконки для платформ
export const platformIcons = {
    Codeforces: "fa-solid fa-chart-line text-blue-600",
    LeetCode: "fa-solid fa-code-branch text-yellow-600",
    Stepik: "fa-solid fa-graduation-cap text-green-600",
    CodeWars: "fa-solid fa-shield-alt text-red-600",
    HackerRank: "fa-solid fa-star text-teal-600"
};

// Генерация недельной статистики
export const generateWeeklyStats = (user = userData) => {
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const today = new Date();

    return days.map((day, index) => {
        // Для демо - случайные данные
        const wasActive = Math.random() > 0.3;

        return {
            day,
            active: wasActive,
            tasks: wasActive ? Math.floor(Math.random() * 3) + 1 : 0,
            exp: wasActive ? Math.floor(Math.random() * 30) + 5 : 0
        };
    });
};

// Функция для обновления пользователя
export const updateUserStreak = (user) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let streakDates = user.streakDates || [];
    let streakDays = user.streakDays || 1;

    // Если сегодня еще не добавлен
    if (!streakDates.includes(today)) {
        // Если вчера был вход - увеличиваем серию
        if (streakDates.includes(yesterdayStr)) {
            streakDays++;
        } else {
            // Если пропущен день больше 1 дня - сбрасываем
            const lastDate = streakDates.length > 0 ?
                new Date(streakDates[streakDates.length - 1]) : null;

            if (lastDate) {
                const daysDiff = Math.floor((new Date(today) - lastDate) / (1000 * 60 * 60 * 24));
                if (daysDiff > 1) {
                    streakDays = 1;
                    streakDates = [];
                }
            }
        }

        streakDates.push(today);
    }

    return {
        ...user,
        streakDates,
        streakDays,
        lastLogin: today
    };
};
// ... существующий код ...

// Функция для создания нового пользователя
export const createNewUser = (userData) => {
    const today = new Date().toISOString().split('T')[0];

    return {
        id: Date.now().toString(), // Будет заменено на uuid в AuthPage
        ...userData,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        // Начальная статистика
        experience: 0,
        level: 1,
        points: 100, // Стартовые баллы
        tasksCompleted: 0,
        achievementsUnlocked: 0,
        streakDays: 1,
        streakDates: [today],
        totalLogins: 1,
        dailyStats: {}
    };
};

// ... остальной код ...