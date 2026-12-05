import API from './api';

export const quizService = {
  getQuizByCourse: async (courseId) => {
    const response = await API.get(`/quizzes/course/${courseId}`);
    return response.data;
  },

  submitQuiz: async (quizId, answers) => {
    const response = await API.post(`/quizzes/${quizId}/submit`, { answers });
    return response.data;
  },

  createOrUpdateQuiz: async (quizData) => {
    const response = await API.post('/quizzes', quizData);
    return response.data;
  },
};
