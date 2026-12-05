import API from './api';

export const enrollmentService = {
  enrollCourse: async (courseId) => {
    const response = await API.post(`/enrollments/enroll/${courseId}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await API.get('/enrollments/my-courses');
    return response.data;
  },

  getCourseLearnData: async (courseId) => {
    const response = await API.get(`/enrollments/${courseId}/learn`);
    return response.data;
  },

  completeLesson: async (courseId, lessonId) => {
    const response = await API.post(`/enrollments/${courseId}/complete-lesson`, { lessonId });
    return response.data;
  },
};
