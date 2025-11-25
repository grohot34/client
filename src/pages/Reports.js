import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { reportService } from '../services/api';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const loadReport = async (reportType) => {
      try {
        setLoading(true);
        setError('');

        let data;
        switch (reportType) {
          case 'users':
            data = await reportService.getUserReport();
            break;
          case 'activity':
            data = await reportService.getActivityReport();
            break;
          case 'system':
            data = await reportService.getSystemReport();
            break;
          case 'general':
          default:
            data = await reportService.getGeneralReport();
            break;
        }

        setReportData(data);
      } catch (error) {
        console.error('Error loading report:', error);
        setError('Ошибка загрузки отчета: ' + error.message);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser?.role_id === 2) {
      loadReport(activeTab);
    }
  }, [currentUser, activeTab]);

  const handleExport = async (format = 'json') => {
    try {
      setError('');
      await reportService.exportReport(activeTab, format); // убрали period
    } catch (error) {
      console.error('Error exporting report:', error);
      setError('Ошибка экспорта отчета: ' + error.message);
    }
  };

  const clearError = () => {
    setError('');
  };

  const formatNumber = (num) => {
    return num ? num.toLocaleString('ru-RU') : '0';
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

  if (currentUser?.role_id !== 2) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-md text-center">
        <h2 className="text-xl font-bold text-red-600 mb-4">Доступ запрещен</h2>
        <p className="text-gray-600">У вас нет прав для доступа к этой странице.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Аналитические отчеты</h1>
        <div className="text-sm text-gray-500">
          {reportData &&
            `Сгенерирован: ${formatDate(
              reportData.generated_at || reportData.report?.generated_at,
            )}`}
        </div>
      </div>

      {/* Уведомления */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <span className="block sm:inline">{error}</span>
          <button onClick={clearError} className="absolute top-0 bottom-0 right-0 px-4 py-3">
            ×
          </button>
        </div>
      )}

      {/* Панель управления - УБРАТЬ ВЫБОР ПЕРИОДА */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {['general', 'users', 'activity', 'system'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === tab
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}>
                {tab === 'general' && 'Общий отчет'}
                {tab === 'users' && 'Пользователи'}
                {tab === 'activity' && 'Активность'}
                {tab === 'system' && 'Система'}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            {/* УБРАТЬ ЭТОТ БЛОК ВЫБОРА ПЕРИОДА */}
            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('json')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Экспорт JSON
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Экспорт CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Загрузка */}
      {loading && (
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <div className="text-lg text-gray-600">Загрузка отчета...</div>
        </div>
      )}

      {/* Содержимое отчета */}
      {!loading && reportData && (
        <div className="space-y-6">
          {/* Общий отчет */}
          {activeTab === 'general' && reportData.report && (
            <div className="space-y-6">
              {/* Основная статистика */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-800">Пользователи</h3>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatNumber(reportData.report.user_statistics.total_users)}
                  </p>
                  <div className="text-sm text-blue-600 space-y-1 mt-2">
                    <div>
                      Сотрудники: {formatNumber(reportData.report.user_statistics.employees)}
                    </div>
                    <div>
                      Администраторы: {formatNumber(reportData.report.user_statistics.admins)}
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h3 className="text-lg font-semibold text-green-800">Активность</h3>
                  <p className="text-2xl font-bold text-green-600">
                    {formatNumber(reportData.report.activity_statistics.recent_posts)}
                  </p>
                  <div className="text-sm text-green-600 space-y-1 mt-2">
                    <div>
                      Посты: {formatNumber(reportData.report.activity_statistics.recent_posts)}
                    </div>
                    <div>
                      Опросы: {formatNumber(reportData.report.activity_statistics.recent_polls)}
                    </div>
                    <div>
                      Голоса: {formatNumber(reportData.report.activity_statistics.recent_votes)}
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h3 className="text-lg font-semibold text-purple-800">Система</h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {reportData.report.system_health.db_size_mb} MB
                  </p>
                  <div className="text-sm text-purple-600 space-y-1 mt-2">
                    <div>Таблицы: {formatNumber(reportData.report.system_health.table_count)}</div>
                    <div>Размер БД: {reportData.report.system_health.db_size_mb} MB</div>
                  </div>
                </div>

                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <h3 className="text-lg font-semibold text-orange-800">Период</h3>
                  <p className="text-2xl font-bold text-orange-600">
                    {reportData.report.period_days} дн.
                  </p>
                  <div className="text-sm text-orange-600 space-y-1 mt-2">
                    <div>
                      Активные авторы:{' '}
                      {formatNumber(reportData.report.activity_statistics.active_posters)}
                    </div>
                    <div>
                      Активные голосующие:{' '}
                      {formatNumber(reportData.report.activity_statistics.active_voters)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Отделы */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Статистика по отделам</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Отдел
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Пользователи
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Администраторы
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Посты
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Опросы
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {reportData.report.department_statistics.map((dept, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {dept.department_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatNumber(dept.user_count)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatNumber(dept.admin_count)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatNumber(dept.post_count)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatNumber(dept.poll_count)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Топ пользователей */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Самые активные пользователи
                </h2>
                <div className="space-y-3">
                  {reportData.report.top_active_users.map((user, index) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {user.first_name[0]}
                            {user.last_name[0]}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.department_name} • {user.role_name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          Активность: {formatNumber(user.total_activity)}
                        </div>
                        <div className="text-sm text-gray-500">
                          Посты: {formatNumber(user.post_count)} • Опросы:{' '}
                          {formatNumber(user.poll_count)} • Голоса: {formatNumber(user.vote_count)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Другие табы можно добавить аналогично */}
          {activeTab !== 'general' && (
            <div className="bg-white p-8 rounded-lg shadow-md text-center">
              <div className="text-gray-500">
                {activeTab === 'users' && 'Отчет по пользователям загружен'}
                {activeTab === 'activity' && `Отчет по активности загружен`}
                {activeTab === 'system' && 'Отчет по системе загружен'}
              </div>
              <pre className="mt-4 text-left text-sm bg-gray-100 p-4 rounded-lg overflow-auto max-h-96">
                {JSON.stringify(reportData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
