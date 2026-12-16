// Centralized environment & production configuration (Vite import.meta.env)
export const ENV = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'LearnSphere',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '2.8.0',
  APP_ENV: import.meta.env.VITE_APP_ENV || import.meta.env.MODE || 'development',
  IS_PROD: Boolean(import.meta.env.PROD),
  API_TIMEOUT_MS: Number(import.meta.env.VITE_API_TIMEOUT_MS || 8000),
  API_MAX_RETRIES: Number(import.meta.env.VITE_API_MAX_RETRIES || 2), 
  GITHUB_API_URL: import.meta.env.VITE_GITHUB_API_URL || 'https://api.github.com',
  OPENLIBRARY_API_URL: import.meta.env.VITE_OPENLIBRARY_API_URL || 'https://openlibrary.org',
  TRANSLATION_API_KEY: import.meta.env.VITE_TRANSLATION_API_KEY || '',
  TRANSLATION_API_URL: import.meta.env.VITE_TRANSLATION_API_URL || ''
};
