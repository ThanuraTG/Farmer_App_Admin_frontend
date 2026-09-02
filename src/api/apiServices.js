import API from './axios';

// Auth Services
export const loginApi = (credentials) => API.post('/auth/login', credentials);
export const getMeApi = () => API.get('/auth/me');

// Admin Dashboard
export const getDashboardStatsApi = () => API.get('/admin/dashboard');

// User Management
export const getUsersApi = (params) => API.get('/users', { params });
export const createUserApi = (data) => API.post('/users', data);
export const getUserByIdApi = (id) => API.get(`/users/${id}`);
export const updateUserApi = (id, data) => API.put(`/users/${id}`, data);
export const updateUserStatusApi = (id, status) => API.put(`/users/${id}/status`, { status });

// Location Hierarchy Management
export const getProvincesApi = () => API.get('/locations/provinces');
export const createProvinceApi = (data) => API.post('/admin/locations/provinces', data);
export const getDistrictsApi = (params) => API.get('/divisions', { params });
export const createDistrictApi = (data) => API.post('/admin/locations/districts', data);
export const getDivisionsApi = (params) => API.get('/locations/divisions', { params });
export const createDivisionApi = (data) => API.post('/admin/locations/divisions', data);

// Crop Master Data Management
export const getCropsApi = (params) => API.get('/crops', { params });
export const getAdminCropsApi = (params) => API.get('/crops/admin/list', { params });
export const getCropByIdApi = (id) => API.get(`/crops/${id}`);
export const createCropApi = (data) => API.post('/crops', data);
export const updateCropApi = (id, data) => API.put(`/crops/${id}`, data);
export const deleteCropApi = (id) => API.delete(`/crops/${id}`);

// Economic Centres
export const getEconomicCentresApi = () => API.get('/economic-centres');
export const getAdminEconomicCentresApi = () => API.get('/admin/economic-centres');
export const createEconomicCentreApi = (data) => API.post('/admin/economic-centres', data);
export const updateEconomicCentreApi = (id, data) => API.put(`/admin/economic-centres/${id}`, data);
export const deleteEconomicCentreApi = (id) => API.delete(`/admin/economic-centres/${id}`);

// Market Prices & CSV Import
export const getMarketPricesApi = (params) => API.get('/market-prices/history', { params });
export const getAdminMarketPricesApi = (params) => API.get('/admin/market-prices', { params });
export const getMarketSummaryApi = (params) => API.get('/market-prices/summary', { params });
export const createMarketPriceApi = (data) => API.post('/admin/market-prices', data);
export const updateMarketPriceApi = (id, data) => API.put(`/admin/market-prices/${id}`, data);
export const deleteMarketPriceApi = (id) => API.delete(`/admin/market-prices/${id}`);
export const importMarketPricesCSVApi = (formData) =>
  API.post('/admin/market-prices/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Cultivation Plans Monitoring
export const getAdminCultivationPlansApi = (params) => API.get('/admin/cultivation-plans', { params });
export const updateCultivationPlanStatusApi = (id, status) => API.put(`/admin/cultivation-plans/${id}/status`, { status });

// Advisories & Notifications
export const getAdminAdvisoriesApi = () => API.get('/admin/advisories');
export const createAdvisoryApi = (data) => API.post('/admin/advisories', data);
export const updateAdvisoryApi = (id, data) => API.put(`/admin/advisories/${id}`, data);
export const deleteAdvisoryApi = (id) => API.delete(`/admin/advisories/${id}`);

export const getAdminNotificationsApi = () => API.get('/admin/notifications');
export const createNotificationApi = (data) => API.post('/admin/notifications', data);
export const updateNotificationApi = (id, data) => API.put(`/admin/notifications/${id}`, data);
export const deleteNotificationApi = (id) => API.delete(`/admin/notifications/${id}`);

// Weather
export const getWeatherCurrentApi = (districtId) => API.get('/weather/current', { params: { districtId } });
export const getWeatherForecastApi = (districtId) => API.get('/weather/forecast', { params: { districtId } });
