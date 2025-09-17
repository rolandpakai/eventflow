interface ImportMetaWithEnv extends ImportMeta {
  env: {
    VITE_API_BASE_URL?: string;
  };
}

export const API_BASE_URL = (() => {
  const url = (import.meta as ImportMetaWithEnv).env.VITE_API_BASE_URL;
  if (!url) {
    throw new Error("VITE_API_BASE_URL environment variable is required but not set");
  }
  return url;
})();

export const getApiUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`;
};
