import API from './axios';

export const checkInAPI         = ()      => API.post('/attendance/checkin');
export const checkOutAPI        = ()      => API.put('/attendance/checkout');
export const breakInAPI         = ()      => API.post('/attendance/breakin');
export const breakOutAPI        = ()      => API.put('/attendance/breakout');
export const getTodayAPI        = ()      => API.get('/attendance/today');
export const getMonthlyAPI      = (month) => API.get(`/attendance/monthly?month=${month}`);
export const getAllAttendanceAPI = (date)  => API.get(`/attendance/all?date=${date}`);