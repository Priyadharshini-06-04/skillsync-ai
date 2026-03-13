import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/me'),
};

// Internship APIs
export const internshipAPI = {
  getAll: () => api.get('/internships'),
  getById: (id) => api.get(`/internships/${id}`),
  create: (data) => api.post('/internships', data),
  getMyPostings: () => api.get('/internships/my/postings'),
  update: (id, data) => api.put(`/internships/${id}`, data),
  delete: (id) => api.delete(`/internships/${id}`),
};

// Application APIs
export const applicationAPI = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/applications/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  predictMatch: (internshipId) => api.get(`/applications/predict-match/${internshipId}`),
  generateCoverLetter: (internshipId) => api.post(`/applications/generate-cover-letter/${internshipId}`),
  apply: (internshipId, data) => api.post(`/applications/apply/${internshipId}`, data),
  getMyApplications: () => api.get('/applications/my-applications'),
  getInternshipApplications: (internshipId) => api.get(`/applications/internship/${internshipId}`),
  updateStatus: (applicationId, data) => api.put(`/applications/${applicationId}/status`, data),
};

export default api;