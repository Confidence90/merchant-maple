/** Formats d'affichage communs à l'espace vendeur (montants en francs CFA). */
const fcfa = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

export const formatFCFA = (value: number | null | undefined): string => `${fcfa.format(value ?? 0)} FCFA`;

export const formatDate = (value: string | null | undefined): string =>
  value ? new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const formatDateTime = (value: string | null | undefined): string =>
  value
    ? new Date(value).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '—';
