/**
 * Jetons JWT enregistrés à la connexion (usersApi.login) : dans localStorage si
 * « se souvenir de moi » est coché, sinon dans sessionStorage.
 */
export const getAccessToken = (): string | null =>
  localStorage.getItem('access_token') || sessionStorage.getItem('access_token');

export const getRefreshToken = (): string | null =>
  localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');

/** Remplace le jeton d'accès là où il était enregistré. */
export const setAccessToken = (token: string): void => {
  const storage = localStorage.getItem('access_token') ? localStorage : sessionStorage;
  storage.setItem('access_token', token);
};

export const clearAuthStorage = (): void => {
  for (const storage of [localStorage, sessionStorage]) {
    for (const key of ['access_token', 'refresh_token', 'user', 'user_data']) storage.removeItem(key);
  }
};
