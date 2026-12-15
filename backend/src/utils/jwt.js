import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Signs a short-lived JWT containing the authenticated admin's ID and email.
 */
export function signAuthToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Verifies a JWT signature and expiration, returning the decoded payload.
 */
export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
