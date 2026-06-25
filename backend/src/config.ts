import "dotenv/config";

export interface AppConfig {
  port: number;
  jwtSecret: string;
  databasePath: string;
  allowedOrigins: string[];
  maxOfflineDuration: number;
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: AppConfig = {
  port: parseInt(process.env["PORT"] ?? "3001", 10),
  jwtSecret: requireEnv("JWT_SECRET"),
  databasePath: process.env["DATABASE_PATH"] ?? "./data/mogul.db",
  allowedOrigins: (process.env["ALLOWED_ORIGINS"] ?? "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  maxOfflineDuration: parseInt(
    process.env["MAX_OFFLINE_DURATION"] ?? "28800",
    10,
  ),
};
