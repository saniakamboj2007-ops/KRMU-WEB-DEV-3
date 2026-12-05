import API from './api';

export const reviewService = {
  getReviewsByCourse: async (courseId) => {
    const response = await API.get(`/reviews/course/${courseId}`);
    return response.data;
  },

  addReview: async (courseId, reviewData) => {
    const response = await API.post(`/reviews/course/${courseId}`, reviewData);
    return response.data;
  },
};
