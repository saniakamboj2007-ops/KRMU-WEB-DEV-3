import API from './api';

export const adminService = {
  getStats: async () => {
    const response = await API.get('/admin/stats');
    return response.data;
  },

  getUsers: async (params = {}) => {
    const response = await API.get('/admin/users', { params });
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await API.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  },

  toggleUserStatus: async (userId) => {
    const response = await API.put(`/admin/users/${userId}/toggle-status`);
    return response.data;
  },

  getPendingCourses: async () => {
    const response = await API.get('/admin/courses/pending');
    return response.data;
  },

  updateCourseStatus: async (courseId, statusData) => {
    const response = await API.put(`/admin/courses/${courseId}/status`, statusData);
    return response.data;
  },
};
