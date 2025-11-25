import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { organizationService } from '../services/api';

const Organization = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDepartment, setNewDepartment] = useState({
    name: '',
    parent_id: '',
  });
  const { user: currentUser } = useAuth();

  useEffect(() => {
    loadOrganizationData();
  }, []);

  const loadOrganizationData = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await organizationService.getOrganization();
      setDepartments(data);
    } catch (error) {
      console.error('Error loading organization data:', error);
      setError('Ошибка загрузки организационной структуры: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await organizationService.createDepartment(newDepartment);
      setSuccess('Отдел успешно создан');
      setShowCreateForm(false);
      setNewDepartment({ name: '', parent_id: '' });
      loadOrganizationData();
    } catch (error) {
      console.error('Error creating department:', error);
      setError('Ошибка создания отдела: ' + error.message);
    }
  };

  const handleDeleteDepartment = async (departmentId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отдел?')) {
      try {
        setError('');
        await organizationService.deleteDepartment(departmentId);
        setSuccess('Отдел успешно удален');
        loadOrganizationData();
      } catch (error) {
        console.error('Error deleting department:', error);
        setError('Ошибка удаления отдела: ' + error.message);
      }
    }
  };

  const clearNotifications = () => {
    setError('');
    setSuccess('');
  };

  const DepartmentCard = ({ department, level = 0 }) => {
    const marginLeft = level * 8;

    return (
      <div style={{ marginLeft: `${marginLeft}px` }} className="mb-4">
        <div className="bg-white border-l-4 border-blue-500 shadow-sm rounded-r-lg p-4">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-semibold text-gray-900">{department.name}</h3>
            {currentUser?.role_id === 2 && (
              <button
                onClick={() => handleDeleteDepartment(department.id)}
                className="text-red-600 hover:text-red-800 text-sm">
                Удалить
              </button>
            )}
          </div>

          <div className="space-y-2">
            {department.users &&
              department.users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user.first_name[0]}
                      {user.last_name[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {user.first_name} {user.last_name}
                    </p>
                    <p className="text-sm text-gray-500 capitalize">{user.role_name}</p>
                  </div>
                </div>
              ))}

            {(!department.users || department.users.length === 0) && (
              <p className="text-sm text-gray-500 italic">Нет сотрудников в отделе</p>
            )}
          </div>
        </div>

        {/* Рекурсивно отображаем дочерние отделы */}
        {department.children &&
          department.children.map((child) => (
            <DepartmentCard key={child.id} department={child} level={level + 1} />
          ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Загрузка организационной структуры...</div>
      </div>
    );
  }

  const totalUsers = departments.reduce((total, dept) => {
    const countUsers = (department) => {
      let count = department.users?.length || 0;
      department.children?.forEach((child) => {
        count += countUsers(child);
      });
      return count;
    };
    return total + countUsers(dept);
  }, 0);

  const totalDepartments = departments.reduce((total, dept) => {
    const countDepartments = (department) => {
      let count = 1;
      department.children?.forEach((child) => {
        count += countDepartments(child);
      });
      return count;
    };
    return total + countDepartments(dept);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Организационная структура</h1>
        {currentUser?.role_id === 2 && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            {showCreateForm ? 'Отмена' : 'Создать отдел'}
          </button>
        )}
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

      {/* Форма создания отдела */}
      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-lg font-semibold mb-4">Создать новый отдел</h2>
          <form onSubmit={handleCreateDepartment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Название отдела
              </label>
              <input
                type="text"
                value={newDepartment.name}
                onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                required
                placeholder="Введите название отдела"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Родительский отдел (опционально)
              </label>
              <select
                value={newDepartment.parent_id}
                onChange={(e) => setNewDepartment({ ...newDepartment, parent_id: e.target.value })}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500">
                <option value="">Без родительского отдела</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Создать отдел
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium">
                Отмена
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Структура компании */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Структура компании</h2>

        {departments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Организационная структура не настроена</p>
            {currentUser?.role_id === 2 && (
              <p className="text-gray-400 mt-2">Создайте первый отдел!</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {departments.map((department) => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        )}
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-800">Отделы</h3>
          <p className="text-2xl font-bold text-blue-600">{totalDepartments}</p>
          <p className="text-sm text-blue-600">Всего отделов в компании</p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="text-lg font-semibold text-green-800">Сотрудники</h3>
          <p className="text-2xl font-bold text-green-600">{totalUsers}</p>
          <p className="text-sm text-green-600">Всего сотрудников</p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h3 className="text-lg font-semibold text-purple-800">Уровни</h3>
          <p className="text-2xl font-bold text-purple-600">
            {Math.max(
              ...departments.map((dept) => {
                const getMaxLevel = (department, level = 0) => {
                  let maxLevel = level;
                  department.children?.forEach((child) => {
                    maxLevel = Math.max(maxLevel, getMaxLevel(child, level + 1));
                  });
                  return maxLevel;
                };
                return getMaxLevel(dept);
              }),
            ) + 1}
          </p>
          <p className="text-sm text-purple-600">Уровней иерархии</p>
        </div>
      </div>
    </div>
  );
};

export default Organization;
