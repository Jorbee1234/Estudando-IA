// URL base da API. Em desenvolvimento vem de .env.development (REACT_APP_API_URL)
export const API_URL = (process.env.REACT_APP_API_URL ?? 'https://volserver.onrender.com').replace(/\/$/, '')
