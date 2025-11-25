import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { statsService } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    newsCount: 0,
    activePolls: 0,
    usersCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        setError('');

        // Получаем статистику с бэкенда
        const statistics = await statsService.getDashboardStats();
        setStats({
          newsCount: statistics.posts_count || 0,
          activePolls: statistics.active_polls_count || 0,
          usersCount: statistics.users_count || 0,
        });
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
        setError('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-gray-200 p-4 rounded-lg h-24"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Добро пожаловать в IT Корпоративный портал, {user?.first_name}!
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            {/* Статистика новостей */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-800">News</h3>
              <p className="text-2xl font-bold text-blue-600">{stats.newsCount.toLocaleString()}</p>
              <p className="text-sm text-blue-600">Посты</p>
            </div>

            {/* Статистика опросов */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-800">Polls</h3>
              <p className="text-2xl font-bold text-green-600">
                {stats.activePolls.toLocaleString()}
              </p>
              <p className="text-sm text-green-600">Активные опросы</p>
            </div>

            {/* Статистика пользователей */}
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="text-lg font-semibold text-purple-800">Пользователи</h3>
              <p className="text-2xl font-bold text-purple-600">
                {stats.usersCount.toLocaleString()}
              </p>
              <p className="text-sm text-purple-600">Зарегистрированные пользователи</p>
            </div>
          </div>

          {/* Быстрые действия */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Быстрые действия</h2>
            <div className="flex flex-wrap gap-4">
              <a
                href="/posts"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                Новости
              </a>
              <a
                href="/polls"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                Участвовать в опросе
              </a>
              {user?.role_id === 2 && (
                <a
                  href="/users"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Управление пользователями
                </a>
              )}
              {user?.role_id === 2 && (
                <a
                  href="/reports"
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Просмотр отчетов
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
