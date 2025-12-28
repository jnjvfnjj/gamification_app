import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { userData } from '../data';

function AuthPage({ onLogin }) {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Валидация
        if (!isLogin) {
            if (!formData.name.trim()) {
                setError('Введите имя');
                return;
            }
            if (!formData.email.trim() || !formData.email.includes('@')) {
                setError('Введите корректный email');
                return;
            }
            if (!formData.username.trim() || formData.username.length < 3) {
                setError('Username должен быть минимум 3 символа');
                return;
            }
            if (!formData.password || formData.password.length < 6) {
                setError('Пароль должен быть минимум 6 символов');
                return;
            }
        } else {
            if (!formData.email.trim()) {
                setError('Введите email или username');
                return;
            }
            if (!formData.password) {
                setError('Введите пароль');
                return;
            }
        }

        // Получаем список пользователей
        const users = JSON.parse(localStorage.getItem('gamification_users') || '[]');

        if (isLogin) {
            // Логин
            const user = users.find(u =>
                (u.email === formData.email || u.username === formData.email) &&
                u.password === formData.password
            );

            if (user) {
                // Обновляем последний вход
                const today = new Date().toISOString().split('T')[0];
                let streakDates = user.streakDates || [];
                let streakDays = user.streakDays || 1;

                if (!streakDates.includes(today)) {
                    streakDates.push(today);
                    streakDays = streakDates.length;
                }

                const updatedUser = {
                    ...user,
                    lastLogin: new Date().toISOString(),
                    streakDates,
                    streakDays,
                    totalLogins: (user.totalLogins || 0) + 1
                };

                // Обновляем в списке
                const updatedUsers = users.map(u =>
                    u.id === user.id ? updatedUser : u
                );
                localStorage.setItem('gamification_users', JSON.stringify(updatedUsers));

                // Вызываем колбэк onLogin
                onLogin(updatedUser);
                setSuccess('Успешный вход!');
                setTimeout(() => navigate('/'), 1000);
            } else {
                setError('Неверный email/username или пароль');
            }
        } else {
            // Регистрация
            if (users.some(u => u.email === formData.email)) {
                setError('Пользователь с таким email уже существует');
                return;
            }

            if (users.some(u => u.username === formData.username)) {
                setError('Этот username уже занят');
                return;
            }

            // Создаем нового пользователя
            const today = new Date().toISOString().split('T')[0];
            const newUser = {
                id: uuidv4(),
                name: formData.name.trim(),
                email: formData.email.trim(),
                username: formData.username.trim(),
                password: formData.password,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                // Начальная статистика
                experience: 0,
                level: 1,
                points: 100,
                tasksCompleted: 0,
                achievementsUnlocked: 0,
                streakDays: 1,
                streakDates: [today],
                totalLogins: 1,
                dailyStats: {}
            };

            // Сохраняем пользователя
            users.push(newUser);
            localStorage.setItem('gamification_users', JSON.stringify(users));

            // Вызываем колбэк onLogin
            onLogin(newUser);
            setSuccess('Регистрация успешна!');
            setTimeout(() => navigate('/'), 1000);
        }
    };

    const handleDemoLogin = () => {
        // Демо-вход
        const today = new Date().toISOString().split('T')[0];
        const demoUser = {
            ...userData,
            id: uuidv4(),
            lastLogin: new Date().toISOString(),
            streakDates: [today],
            streakDays: 1,
            totalLogins: 1
        };

        // Сохраняем демо пользователя
        const users = JSON.parse(localStorage.getItem('gamification_users') || '[]');
        users.push(demoUser);
        localStorage.setItem('gamification_users', JSON.stringify(users));

        onLogin(demoUser);
        navigate('/');
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-gamepad text-white text-3xl"></i>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        {isLogin ? 'Добро пожаловать!' : 'Присоединяйтесь!'}
                    </h1>
                    <p className="text-gray-600 mt-2">
                        {isLogin ? 'Войдите в систему геймификации' : 'Создайте аккаунт для начала обучения'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 animate-fadeIn">
                        <i className="fas fa-exclamation-circle mr-2"></i>
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 animate-fadeIn">
                        <i className="fas fa-check-circle mr-2"></i>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">
                                    Имя и фамилия *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="Иван Иванов"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">
                                    Username *
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="ivan_2024"
                                />
                            </div>
                        </>
                    )}

                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                            {isLogin ? 'Email или Username *' : 'Email *'}
                        </label>
                        <input
                            type="text"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            placeholder={isLogin ? 'email@example.com или username' : 'email@example.com'}
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                            Пароль *
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            placeholder="••••••••"
                        />
                        {!isLogin && (
                            <p className="text-xs text-gray-500 mt-2">
                                <i className="fas fa-info-circle mr-1"></i>
                                Пароль должен содержать минимум 6 символов
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl mb-4"
                    >
                        <i className={`fas fa-${isLogin ? 'sign-in-alt' : 'user-plus'} mr-2`}></i>
                        {isLogin ? 'Войти' : 'Зарегистрироваться'}
                    </button>
                </form>

                <div className="text-center mb-4">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError('');
                            setSuccess('');
                            setFormData({ name: '', email: '', username: '', password: '' });
                        }}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <i className={`fas fa-${isLogin ? 'user-plus' : 'sign-in-alt'} mr-2`}></i>
                        {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
                    </button>
                </div>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">или</span>
                    </div>
                </div>

                <button
                    onClick={handleDemoLogin}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl"
                >
                    <i className="fas fa-play-circle mr-2"></i>
                    Быстрый старт (демо)
                </button>

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="text-center text-sm text-gray-600">
                        <p className="font-medium mb-2">Система геймификации обучения включает:</p>
                        <ul className="space-y-1">
                            <li><i className="fas fa-check text-green-500 mr-2"></i>Реальные задачи с Codeforces, LeetCode</li>
                            <li><i className="fas fa-check text-green-500 mr-2"></i>Прогрессивная система уровней</li>
                            <li><i className="fas fa-check text-green-500 mr-2"></i>Достижения и награды</li>
                            <li><i className="fas fa-check text-green-500 mr-2"></i>Отслеживание активности</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuthPage;