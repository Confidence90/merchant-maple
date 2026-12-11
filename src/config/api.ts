/** Adresse du backend Django, réglable par VITE_API_BASE_URL (sans /api à la fin). */
export const BACKEND_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

/** Préfixe de toutes les routes de l'API. */
export const API_BASE_URL = `${BACKEND_URL}/api`;

/** URL absolue d'un fichier média renvoyé par l'API sous forme de chemin relatif. */
export const mediaUrl = (path?: string | null): string =>
  !path || /^https?:\/\//.test(path) ? path || '' : `${BACKEND_URL}${path}`;
