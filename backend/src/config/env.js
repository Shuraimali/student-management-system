import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";
const jwtSecret = process.env.JWT_SECRET || "fallback_dev_secret_change_me";

if (nodeEnv === "production" && (!process.env.JWT_SECRET || jwtSecret.startsWith("dev_") || jwtSecret === "fallback_dev_secret_change_me")) {
  throw new Error("JWT_SECRET must be set to a strong secret in production.");
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  nodeEnv,
};
