/**
 * Transforme une erreur renvoyée par l'API Django REST en messages lisibles.
 * Formats gérés : { error }, { detail }, { message }, { non_field_errors: [...] },
 * { champ: ["message", ...] } et une chaîne brute.
 */
export interface ApiErrors {
  /** Résumé à afficher (toast). */
  message: string;
  /** Message par champ du backend (ex. id_front_image). */
  fields: Record<string, string>;
}

const GENERIC_KEYS = ['error', 'detail', 'message', 'non_field_errors'];

const asText = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(' ');
  if (value && typeof value === 'object') return Object.values(value).map(asText).filter(Boolean).join(' ');
  return value == null ? '' : String(value);
};

interface ErrorWithResponse {
  response?: { data?: unknown; status?: number };
  message?: string;
}

export function extractApiErrors(
  error: unknown,
  labels: Record<string, string> = {},
  fallback = 'Une erreur est survenue.',
): ApiErrors {
  const err = error as ErrorWithResponse;
  const data = err?.response?.data;
  const fields: Record<string, string> = {};
  const general: string[] = [];

  if (typeof data === 'string') {
    // Page HTML d'erreur serveur : inutile de l'afficher telle quelle.
    if (!data.trim().startsWith('<')) general.push(data);
  } else if (data && typeof data === 'object') {
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const text = asText(value);
      if (!text) continue;
      if (GENERIC_KEYS.includes(key)) general.push(text);
      else fields[key] = text;
    }
  }

  const fieldLines = Object.entries(fields).map(([key, text]) => `${labels[key] ?? key} : ${text}`);
  const parts = [...general, ...fieldLines];
  if (!parts.length) {
    if (!err?.response) parts.push('Impossible de joindre le serveur. Vérifiez votre connexion.');
    else if (err.response.status === 413) parts.push('Fichier trop volumineux.');
    else parts.push(fallback);
  }
  return { message: parts.join('\n'), fields };
}
