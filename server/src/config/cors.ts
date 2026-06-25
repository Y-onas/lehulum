import cors from 'cors';
import type { CorsOptions } from 'cors';

let corsInstance: ReturnType<typeof cors> | null = null;

export function getCorsMiddleware() {
  if (corsInstance) return corsInstance;

  // Lazy load to ensure dotenv has loaded.
  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const defaultDevOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
  ];

  const allowedOrigins = [...new Set([...defaultDevOrigins, ...envOrigins])];
  const isDevelopment = process.env.NODE_ENV !== 'production';

  corsInstance = cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (curl/postman/server-to-server).
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      // In development, allow localhost/127.0.0.1 on any port (e.g. Vite fallback ports).
      if (
        isDevelopment &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        callback(null, true);
        return;
      }

      callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-clerk-user-id'],
  });

  return corsInstance;
}
