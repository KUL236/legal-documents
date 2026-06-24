const configuredApiBase = process.env.REACT_APP_API_BASE_URL;

export const API_BASE = configuredApiBase
  ? `${configuredApiBase.replace(/\/$/, '')}/api`
  : '/api';
