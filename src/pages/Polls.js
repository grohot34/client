import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { pollService } from '../services/api';

const Polls = () => {
  const [polls, setPolls] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPoll, setNewPoll] = useState({
    question: '',
    options: ['', ''],
    expires_at: '',
  });
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPolls();
  }, []);

  const loadPolls = async () => {
    try {
      setLoading(true);
      const data = await pollService.getPolls();
      console.log('Loaded polls:', data);
      setPolls(data);
    } catch (error) {
      console.error('Error loading polls:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOption = () => {
    setNewPoll({
      ...newPoll,
      options: [...newPoll.options, ''],
    });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...newPoll.options];
    newOptions[index] = value;
    setNewPoll({ ...newPoll, options: newOptions });
  };

  const handleRemoveOption = (index) => {
    if (newPoll.options.length > 2) {
      const newOptions = newPoll.options.filter((_, i) => i !== index);
      setNewPoll({ ...newPoll, options: newOptions });
    }
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    try {
      const filteredOptions = newPoll.options.filter((option) => option.trim() !== '');

      if (filteredOptions.length < 2) {
        alert('Добавьте как минимум 2 варианта ответа');
        return;
      }

      await pollService.createPoll({
        ...newPoll,
        options: filteredOptions,
      });

      setShowCreateForm(false);
      setNewPoll({ question: '', options: ['', ''], expires_at: '' });
      loadPolls();
    } catch (error) {
      console.error('Error creating poll:', error);
      alert('Ошибка при создании опроса: ' + error.message);
    }
  };

  const handleVote = async (pollId, optionId) => {
    try {
      console.log('Voting for option:', optionId, 'in poll:', pollId);
      await pollService.vote(optionId);
      loadPolls(); // Перезагружаем все опросы
    } catch (error) {
      console.error('Error voting:', error);
      alert('Ошибка при голосовании: ' + error.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const isPollExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Загрузка опросов...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Опросы</h1>
        {user && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            {showCreateForm ? 'Отмена' : 'Создать опрос'}
          </button>
        )}
      </div>

      {/* Форма создания опроса */}
      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border">
          <h2 className="text-lg font-semibold mb-4">Создать новый опрос</h2>
          <form onSubmit={handleCreatePoll} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Вопрос опроса</label>
              <input
                type="text"
                value={newPoll.question}
                onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                required
                placeholder="Введите вопрос для опроса"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Варианты ответов
              </label>
              <div className="space-y-2">
                {newPoll.options.map((option, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                      placeholder={`Вариант ${index + 1}`}
                      required
                    />
                    {newPoll.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(index)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-md text-sm">
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddOption}
                className="mt-2 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm">
                + Добавить вариант
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Дата окончания (опционально)
              </label>
              <input
                type="date"
                value={newPoll.expires_at}
                onChange={(e) => setNewPoll({ ...newPoll, expires_at: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Создать опрос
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

      {/* Список опросов - УПРОЩЕННАЯ ВЕРСИЯ */}
      <div className="space-y-6">
        {polls.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500 text-lg">Опросов пока нет</p>
            <p className="text-gray-400 mt-2">Создайте первый опрос!</p>
          </div>
        ) : (
          polls.map((poll) => (
            <div key={poll.id} className="bg-white p-6 rounded-lg shadow-md border">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900">{poll.question}</h3>
                <div className="text-right text-sm text-gray-500">
                  <div>
                    Автор: {poll.first_name} {poll.last_name}
                  </div>
                  <div>Создан: {formatDate(poll.created_at)}</div>
                  {poll.expires_at && (
                    <div
                      className={
                        isPollExpired(poll.expires_at)
                          ? 'text-red-600 font-semibold'
                          : 'text-orange-600'
                      }>
                      {isPollExpired(poll.expires_at)
                        ? 'Завершен'
                        : `До: ${formatDate(poll.expires_at)}`}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm text-gray-600 mb-3">
                  Всего голосов: <span className="font-semibold">{poll.total_votes || 0}</span>
                  {poll.user_voted && (
                    <span className="ml-2 text-green-600">✓ Вы проголосовали</span>
                  )}
                </div>

                {/* ПРОСТАЯ ВЕРСИЯ - всегда показываем кнопки для голосования */}
                {poll.options && poll.options.length > 0 ? (
                  <div className="space-y-2">
                    {poll.options.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => handleVote(poll.id, option.id)}
                        disabled={poll.user_voted || isPollExpired(poll.expires_at)}
                        className={`w-full text-left p-3 border rounded-lg transition-colors ${
                          poll.user_voted || isPollExpired(poll.expires_at)
                            ? 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
                            : 'border-gray-300 hover:bg-blue-50 hover:border-blue-300'
                        }`}>
                        <div className="flex justify-between items-center">
                          <span>{option.option_text}</span>
                          {option.vote_count > 0 && (
                            <span className="text-sm text-gray-500">
                              {option.vote_count} голосов
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 text-center py-4">
                    Варианты ответов не загружены
                  </div>
                )}

                {!user && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-yellow-800 text-sm">
                      Для участия в опросе необходимо войти в систему
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Polls;
