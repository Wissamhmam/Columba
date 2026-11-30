// Admin-wide constants — imported by pages and components
const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL || 'https://columba.onrender.com';

export const backendUrl = configuredBackendUrl.trim().replace(/\/+$/, '');
export const currency = 'DT';
