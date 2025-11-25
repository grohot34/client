import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { profileService, userService } from '../services/api';

const Profile = () => {
  const { user: currentUser, logout } = useAuth();
  const [user, setUser] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department_id: '',
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
      loadDepartments();
      loadUserStats();
    }
  }, [currentUser]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const userData = await profileService.getProfile();
      setUser(userData);
      setFormData({
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        department_id: userData.department_id || '',
      });
    } catch (error) {
      console.error('Error loading user profile:', error);
      setError('Ошибка загрузки профиля');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    try {
      const data = await userService.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  const loadUserStats = async () => {
    try {
      const data = await profileService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');

      await profileService.updateProfile({
        first_name: formData.first_name,
        last_name: formData.last_name,
        department_id: formData.department_id ? parseInt(formData.department_id) : null,
      });

      setSuccess('Профиль успешно обновлен');
      setEditing(false);
      loadUserProfile(); // Перезагружаем данные
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Ошибка обновления профиля: ' + error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setFormData({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      department_id: user.department_id || '',
    });
    setError('');
    setSuccess('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');

      // Валидация
      if (passwordData.new_password.length < 6) {
        setError('Новый пароль должен содержать минимум 6 символов');
        return;
      }

      if (passwordData.new_password !== passwordData.confirm_password) {
        setError('Новый пароль и подтверждение не совпадают');
        return;
      }

      await profileService.changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      });

      setSuccess('Пароль успешно изменен');
      setShowPasswordForm(false);
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    } catch (error) {
      console.error('Error changing password:', error);
      setError('Ошибка смены пароля: ' + error.message);
    }
  };

  const handleCancelPasswordChange = () => {
    setShowPasswordForm(false);
    setPasswordData({
      current_password: '',
      new_password: '',
      confirm_password: '',
    });
    setError('');
    setSuccess('');
  };

  const clearNotifications = () => {
    setError('');
    setSuccess('');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Загрузка профиля...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-md text-center">
        <h2 className="text-xl font-bold text-red-600 mb-4">Ошибка</h2>
        <p className="text-gray-600">Не удалось загрузить профиль пользователя.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Личный кабинет</h1>
        <div className="space-x-2">
          {!editing && !showPasswordForm && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Редактировать профиль
              </button>
              <button
                onClick={() => setShowPasswordForm(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Сменить пароль
              </button>
            </>
          )}
        </div>
      </div>

      {/* Уведомления */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <span className="block sm:inline">{error}</span>
          <button
            onClick={clearNotifications}
            className="absolute top-0 bottom-0 right-0 px-4 py-3">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
          <span className="block sm:inline">{success}</span>
          <button
            onClick={clearNotifications}
            className="absolute top-0 bottom-0 right-0 px-4 py-3">
            ×
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Основная информация */}
        <div className="lg:col-span-2 space-y-6">
          {/* Форма редактирования профиля */}
          {editing && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Редактирование профиля</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Фамилия</label>
                    <input
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full rounded-md border-gray-300 bg-gray-100 shadow-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">Email нельзя изменить</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Отдел</label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                    <option value="">Не назначен</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                    Сохранить
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium">
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Форма смены пароля */}
          {showPasswordForm && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Смена пароля</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Текущий пароль
                  </label>
                  <input
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, current_password: e.target.value })
                    }
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                    placeholder="Введите текущий пароль"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Новый пароль
                  </label>
                  <input
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, new_password: e.target.value })
                    }
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                    placeholder="Введите новый пароль (минимум 6 символов)"
                    minLength="6"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Подтверждение нового пароля
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, confirm_password: e.target.value })
                    }
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                    placeholder="Повторите новый пароль"
                    minLength="6"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                    Сменить пароль
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelPasswordChange}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium">
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Информация о профиле (когда не редактируется) */}
          {!editing && !showPasswordForm && user && (
            <>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Основная информация</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
                      <p className="text-gray-900 font-medium">{user.first_name}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Фамилия
                      </label>
                      <p className="text-gray-900 font-medium">{user.last_name}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{user.email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Имя пользователя
                    </label>
                    <p className="text-gray-900">{user.username}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Отдел</label>
                    <p className="text-gray-900">{user.department_name || 'Не назначен'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Роль</label>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role_id === 2
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                      {user.role_name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Статистика активности */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Статистика активности</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {stats?.posts_count || 0}
                    </div>
                    <div className="text-sm text-blue-600">Созданных постов</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {stats?.polls_participated || 0}
                    </div>
                    <div className="text-sm text-green-600">Участий в опросах</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {stats?.polls_created || 0}
                    </div>
                    <div className="text-sm text-purple-600">Созданных опросов</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {stats?.days_in_system || 0}
                    </div>
                    <div className="text-sm text-orange-600">Дней в системе</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Боковая панель */}
        <div className="space-y-6">
          {/* Аватар и краткая информация */}
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <div className="flex justify-center mb-4">
              <div className="h-24 w-24 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {user?.first_name?.[0]}
                  {user?.last_name?.[0]}
                </span>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {user?.first_name} {user?.last_name}
            </h3>
            <p className="text-gray-600 text-sm mt-1">{user?.role_name}</p>
            <p className="text-gray-500 text-xs mt-2">
              В системе с {user ? formatDate(user.created_at) : ''}
            </p>
          </div>

          {/* Быстрые действия */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Быстрые действия</h3>
            <div className="space-y-2">
              <button
                onClick={() => (window.location.href = '/posts')}
                className="w-full text-left p-3 border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors">
                📝 Создать новость
              </button>
              <button
                onClick={() => (window.location.href = '/polls')}
                className="w-full text-left p-3 border border-gray-300 rounded-lg hover:bg-green-50 hover:border-green-300 transition-colors">
                📊 Создать опрос
              </button>
              {user?.role_id === 2 && (
                <button
                  onClick={() => (window.location.href = '/users')}
                  className="w-full text-left p-3 border border-gray-300 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-colors">
                  👥 Управление пользователями
                </button>
              )}
              <button
                onClick={logout}
                className="w-full text-left p-3 border border-red-300 rounded-lg hover:bg-red-50 text-red-600 transition-colors">
                🚪 Выйти из системы
              </button>
            </div>
          </div>

          {/* Безопасность */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Безопасность</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Последняя смена пароля</span>
                <span className="text-sm text-gray-900">
                  {user ? formatDate(user.created_at) : 'Никогда'}
                </span>
              </div>
              <button
                onClick={() => setShowPasswordForm(true)}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                🔒 Сменить пароль
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
