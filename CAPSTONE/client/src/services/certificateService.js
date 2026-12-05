import API from './api';

export const certificateService = {
  generateCertificate: async (courseId) => {
    const response = await API.post(`/certificates/generate/${courseId}`);
    return response.data;
  },

  getCertificateById: async (certificateId) => {
    const response = await API.get(`/certificates/${certificateId}`);
    return response.data;
  },

  getMyCertificates: async () => {
    const response = await API.get('/certificates/my-certificates');
    return response.data;
  },
};
