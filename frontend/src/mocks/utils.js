export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
export const mockDelay = (ms = 400) => new Promise((r) => setTimeout(r, ms));
