import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { backupService } from '../services/api';

const Backup = () => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedType, setSelectedType] = useState('full');
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (currentUser?.role_id === 2) {
      loadBackups();
    }
  }, [currentUser]);

  const loadBackups = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await backupService.listBackups();
      setBackups(data.backups);
    } catch (error) {
      console.error('Error loading backups:', error);
      setError('Ошибка загрузки списка резервных копий: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    try {
      setCreating(true);
      setError('');
      setSuccess('');

      const result = await backupService.createBackup(selectedType);

      setSuccess(`Резервная копия создана успешно: ${result.backup.filename}`);
      loadBackups(); // Обновляем список
    } catch (error) {
      console.error('Error creating backup:', error);
      setError('Ошибка создания резервной копии: ' + error.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadBackup = async (filename) => {
    try {
      setError('');
      await backupService.downloadBackup(filename);
      setSuccess(`Резервная копия ${filename} скачана успешно`);
    } catch (error) {
      console.error('Error downloading backup:', error);
      setError('Ошибка скачивания резервной копии: ' + error.message);
    }
  };

  const handleDeleteBackup = async (filename) => {
    if (window.confirm(`Вы уверены, что хотите удалить резервную копию "${filename}"?`)) {
      try {
        setError('');
        await backupService.deleteBackup(filename);
        setSuccess(`Резервная копия ${filename} удалена успешно`);
        loadBackups(); // Обновляем список
      } catch (error) {
        console.error('Error deleting backup:', error);
        setError('Ошибка удаления резервной копии: ' + error.message);
      }
    }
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

  const getBackupTypeLabel = (type) => {
    const types = {
      full: 'Полная',
      schema: 'Только схема',
      data: 'Только данные',
    };
    return types[type] || type;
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
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Управление резервными копиями</h1>
        <div className="text-sm text-gray-500">
          Всего копий: <span className="font-semibold">{backups.length}</span>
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

      {/* Панель создания бэкапа */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Создать резервную копию</h2>
        <div className="flex items-end space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Тип резервной копии
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
              <option value="full">Полная копия (схема + данные)</option>
              <option value="schema">Только схема базы данных</option>
              <option value="data">Только данные</option>
            </select>
          </div>
          <button
            onClick={handleCreateBackup}
            disabled={creating}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors">
            {creating ? 'Создание...' : 'Создать резервную копию'}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-3">
          {selectedType === 'full' &&
            'Создает полную резервную копию базы данных включая схему и все данные.'}
          {selectedType === 'schema' &&
            'Создает копию только структуры базы данных (таблицы, индексы, constraints).'}
          {selectedType === 'data' && 'Создает копию только данных без структуры базы данных.'}
        </p>
      </div>

      {/* Список резервных копий */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Существующие резервные копии</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="text-lg text-gray-600">Загрузка резервных копий...</div>
          </div>
        ) : backups.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">Резервные копии отсутствуют</p>
            <p className="text-gray-400 mt-2">Создайте первую резервную копию базы данных</p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Имя файла
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Тип
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Размер
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Дата создания
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {backups.map((backup) => (
                  <tr key={backup.filename} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{backup.filename}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          backup.type === 'full'
                            ? 'bg-blue-100 text-blue-800'
                            : backup.type === 'schema'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                        {getBackupTypeLabel(backup.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {backup.size}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(backup.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleDownloadBackup(backup.filename)}
                        className="text-blue-600 hover:text-blue-900">
                        Скачать
                      </button>
                      <button
                        onClick={() => handleDeleteBackup(backup.filename)}
                        className="text-red-600 hover:text-red-900">
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Информация о бэкапах */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Важная информация</h3>
        <ul className="text-yellow-700 text-sm space-y-1">
          <li>
            • Резервные копии сохраняются в папке{' '}
            <code className="bg-yellow-100 px-1 rounded">server/backups/</code>
          </li>
          <li>
            • Для работы функции требуется установленный{' '}
            <code className="bg-yellow-100 px-1 rounded">pg_dump</code>
          </li>
          <li>• Регулярно скачивайте и сохраняйте резервные копии в безопасном месте</li>
          <li>• Рекомендуется создавать полные резервные копии перед обновлениями системы</li>
        </ul>
      </div>
    </div>
  );
};

export default Backup;
