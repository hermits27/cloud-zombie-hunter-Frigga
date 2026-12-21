import 'dotenv/config';

export function loadEnv() {
  const { MONGODB_URI, PORT, CLIENT_ORIGIN } = process.env;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and set it.');
  }

  return {
    mongodbUri: MONGODB_URI,
    port: Number(PORT) || 5000,
    clientOrigin: CLIENT_ORIGIN || 'http://localhost:5173',
  };
}
