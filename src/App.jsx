import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import MainApp from './pages/MainApp';

function App() {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('current_user');
        if (savedUser) {
            try {
                setCurrentUser(JSON.parse(savedUser));
            } catch (e) {
                console.error('Ошибка загрузки пользователя:', e);
            }
        }
        setLoading(false);
    }, []);

    const handleLogin = (user) => {
        setCurrentUser(user);
        localStorage.setItem('current_user', JSON.stringify(user));
    };

    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('current_user');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-gray-600">Загрузка...</p>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            <Route
                path="/auth"
                element={
                    !currentUser ?
                        <AuthPage onLogin={handleLogin} /> :
                        <Navigate to="/" />
                }
            />
            <Route
                path="/"
                element={
                    currentUser ?
                        <MainApp user={currentUser} onLogout={handleLogout} /> :
                        <Navigate to="/auth" />
                }
            />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}

export default App;