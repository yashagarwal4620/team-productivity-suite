import API from './axios';

export const getAllUsersAPI  = ()          => API.get('/users');
export const getEmployeesAPI = ()         => API.get('/users/employees');
export const getUserByIdAPI  = (id)       => API.get(`/users/${id}`);
export const updateUserAPI   = (id, data) => API.put(`/users/${id}`, data);
export const deleteUserAPI   = (id)       => API.delete(`/users/${id}`);