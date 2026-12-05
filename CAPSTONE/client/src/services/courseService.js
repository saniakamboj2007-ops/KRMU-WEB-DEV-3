import API from './api';

export const courseService = {
  getCourses: async (params = {}) => {
    const response = await API.get('/courses', { params });
    return response.data;
  },

  getFeaturedCourses: async () => {
    const response = await API.get('/courses/featured');
    return response.data;
  },

  getCourseById: async (idOrSlug) => {
    const response = await API.get(`/courses/${idOrSlug}`);
    return response.data;
  },

  createCourse: async (courseData) => {
    const response = await API.post('/courses', courseData);
    return response.data;
  },

  updateCourse: async (id, courseData) => {
    const response = await API.put(`/courses/${id}`, courseData);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await API.delete(`/courses/${id}`);
    return response.data;
  },

  addModule: async (courseId, moduleData) => {
    const response = await API.post(`/courses/${courseId}/modules`, moduleData);
    return response.data;
  },

  addLesson: async (courseId, lessonData) => {
    const response = await API.post(`/courses/${courseId}/lessons`, lessonData);
    return response.data;
  },

  updateLesson: async (lessonId, lessonData) => {
    const response = await API.put(`/courses/lessons/${lessonId}`, lessonData);
    return response.data;
  },

  deleteLesson: async (lessonId) => {
    const response = await API.delete(`/courses/lessons/${lessonId}`);
    return response.data;
  },
};
