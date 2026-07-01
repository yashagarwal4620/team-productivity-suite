import API from './axios';

export const loginAPI         = (data) => API.post('/auth/login', data);
export const registerAPI      = (data) => API.post('/auth/register', data);
export const getProfileAPI    = ()     => API.get('/auth/profile');
export const updateProfileAPI = (data) => API.put('/auth/profile', data);