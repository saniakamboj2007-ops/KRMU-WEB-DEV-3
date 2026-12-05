import API from './api';

export const instructorService = {
  getStats: async () => {
    const response = await API.get('/instructor/stats');
    return response.data;
  },

  getCourses: async () => {
    const response = await API.get('/instructor/courses');
    return response.data;
  },

  getStudents: async () => {
    const response = await API.get('/instructor/students');
    return response.data;
  },
};
