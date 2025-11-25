const API_URL = '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Auth Service
export const authService = {
  login: async (username, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(errorData.error || 'Login failed');
    }

    return await response.json();
  },

  register: async (userData) => {
    // Убираем role_id из данных, отправляемых на сервер
    const { role_id, ...userDataWithoutRole } = userData;

    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userDataWithoutRole),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(errorData.error || 'Registration failed');
    }

    return await response.json();
  },

  getRoles: async () => {
    const response = await fetch(`${API_URL}/auth/roles`);
    return await response.json();
  },
};

// Post Service
export const postService = {
  getPosts: async () => {
    const response = await fetch(`${API_URL}/posts`);
    return await response.json();
  },

  getTemplates: async () => {
    const response = await fetch(`${API_URL}/posts/templates`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
    });
    return await response.json();
  },

  createPost: async (postData) => {
    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(postData),
    });
    return await response.json();
  },
};

// Poll Service
export const pollService = {
  getPolls: async () => {
    const response = await fetch(`${API_URL}/polls`);
    return await response.json();
  },

  createPoll: async (pollData) => {
    const response = await fetch(`${API_URL}/polls`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(pollData),
    });
    return await response.json();
  },

  vote: async (pollOptionId) => {
    const response = await fetch(`${API_URL}/polls/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ poll_option_id: pollOptionId }),
    });
    return await response.json();
  },

  getMyVote: async (pollId) => {
    const response = await fetch(`${API_URL}/polls/${pollId}/my-vote`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    return await response.json();
  },
};

// User Management Service
export const userService = {
  getUsers: async () => {
    const response = await fetch(`${API_URL}/users`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get users');
    }

    return await response.json();
  },

  getUser: async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user');
    }

    return await response.json();
  },

  updateUser: async (userId, userData) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update user');
    }

    return await response.json();
  },

  deleteUser: async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete user');
    }

    return await response.json();
  },

  getDepartments: async () => {
    const response = await fetch(`${API_URL}/users/departments`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get departments');
    }

    return await response.json();
  },

  getUserStats: async (userId) => {
    const response = await fetch(`${API_URL}/users/${userId}/stats`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user stats');
    }

    return await response.json();
  },
};

// Organization Service
export const organizationService = {
  getOrganization: async () => {
    const response = await fetch(`${API_URL}/organization`);
    return await response.json();
  },

  getDepartments: async () => {
    const response = await fetch(`${API_URL}/organization/departments`);
    return await response.json();
  },

  createDepartment: async (departmentData) => {
    const response = await fetch(`${API_URL}/organization`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(departmentData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create department');
    }

    return await response.json();
  },

  updateDepartment: async (departmentId, departmentData) => {
    const response = await fetch(`${API_URL}/organization/${departmentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(departmentData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update department');
    }

    return await response.json();
  },

  deleteDepartment: async (departmentId) => {
    const response = await fetch(`${API_URL}/organization/${departmentId}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete department');
    }

    return await response.json();
  },
};

// Profile Service
export const profileService = {
  getProfile: async () => {
    const response = await fetch(`${API_URL}/profile`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get profile');
    }

    return await response.json();
  },

  updateProfile: async (profileData) => {
    const response = await fetch(`${API_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update profile');
    }

    return await response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_URL}/profile/stats`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get profile stats');
    }

    return await response.json();
  },

  changePassword: async (passwordData) => {
    const response = await fetch(`${API_URL}/profile/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(passwordData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to change password');
    }

    return await response.json();
  },
};

// Backup Service
export const backupService = {
  createBackup: async (backupType = 'full') => {
    const response = await fetch(`${API_URL}/backup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ backup_type: backupType }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create backup');
    }

    return await response.json();
  },

  listBackups: async () => {
    const response = await fetch(`${API_URL}/backup`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to list backups');
    }

    return await response.json();
  },

  downloadBackup: async (filename) => {
    const response = await fetch(`${API_URL}/backup/download/${filename}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to download backup');
    }

    // Создаем blob и ссылку для скачивания
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    return { success: true };
  },

  deleteBackup: async (filename) => {
    const response = await fetch(`${API_URL}/backup/${filename}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete backup');
    }

    return await response.json();
  },
};

// Report Service
export const reportService = {
  getGeneralReport: async () => {
    try {
      const response = await fetch(`${API_URL}/reports/general`, {
        headers: {
          ...getAuthHeader(),
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server response error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Failed to get general report: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in getGeneralReport:', error);
      throw error;
    }
  },

  getUserReport: async () => {
    try {
      const response = await fetch(`${API_URL}/reports/users`, {
        headers: {
          ...getAuthHeader(),
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server response error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Failed to get user report: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in getUserReport:', error);
      throw error;
    }
  },

  getActivityReport: async () => {
    try {
      const response = await fetch(`${API_URL}/reports/activity`, {
        headers: {
          ...getAuthHeader(),
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server response error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Failed to get activity report: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in getActivityReport:', error);
      throw error;
    }
  },

  getSystemReport: async () => {
    const response = await fetch(`${API_URL}/reports/system`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get system report');
    }

    return await response.json();
  },

  exportReport: async (reportType = 'general', format = 'json') => {
    // убрали period
    const response = await fetch(
      `${API_URL}/reports/export?report_type=${reportType}&format=${format}`, // убрали period
      {
        headers: {
          ...getAuthHeader(),
        },
      },
    );

    if (!response.ok) {
      throw new Error('Failed to export report');
    }

    if (format === 'csv') {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true };
    } else if (format === 'json') {
      // Логика для JSON
      const data = await response.json();

      // Создаем Blob из JSON данных
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report_${reportType}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true };
    }

    return await response.json();
  },
};

export const statsService = {
  getDashboardStats: async () => {
    const response = await fetch(`${API_URL}/dashboard/stats`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get dashboard statistics');
    }

    return await response.json();
  },
};
