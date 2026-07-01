import API from './axios';

export const submitReportAPI  = (data)  => API.post('/reports/daily', data);
export const getMyReportsAPI  = (month) => API.get(`/reports/my?month=${month}`);
export const getAllReportsAPI  = (month) => API.get(`/reports/all?month=${month}`);
export const getDashboardAPI  = ()      => API.get('/reports/dashboard');

export const exportAttendancePDFAPI   = (month) => API.get(`/export/attendance/pdf?month=${month}`,   { responseType: 'blob' });
export const exportAttendanceExcelAPI = (month) => API.get(`/export/attendance/excel?month=${month}`, { responseType: 'blob' });
export const exportMyReportPDFAPI     = (month) => API.get(`/export/report/pdf?month=${month}`,       { responseType: 'blob' });