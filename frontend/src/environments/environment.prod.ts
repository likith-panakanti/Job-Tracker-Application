/**
 * Production build. '/api' works when nginx serves the app and proxies /api to the backend
 * (docker-compose). If the frontend and backend are hosted separately, put the full
 * backend URL here, for example 'https://jobtrackr-api.onrender.com/api'.
 */
export const environment = {
  apiUrl: '/api'
};
