export const CONFIG = {
  PORT: parseInt(process.env.PORT || '3001', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  VARNA_BBOX: process.env.VARNA_BBOX
    ? process.env.VARNA_BBOX.split(',').map(Number)
    : [43.10, 27.80, 43.30, 28.00], // south,west,north,east
} as const;