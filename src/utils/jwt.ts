import { createSecretKey } from "node:crypto";
import { type JWTPayload, SignJWT, jwtVerify } from "jose";
import env from "../env.ts";
import { Businesses } from "../db/schema.ts";

export interface JwtPayload extends JWTPayload {
  id: string;
  email: string;
  status: string;
}

export const generateAccessToken = (payload: JwtPayload): Promise<string> => {
  const secret = env.JWT_ACCESS_SECRET;
  const secretKey = createSecretKey(secret, "utf-8");

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRE_IN)
    .sign(secretKey);
};

export const generateRefreshToken = (payload: JwtPayload): Promise<string> => {
  const secret = env.JWT_REFRESH_SECRET;
  const secretKey = createSecretKey(secret, "utf-8");

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRE_IN)
    .sign(secretKey);
};

export const verifyAccessToken = async (token: string): Promise<JwtPayload> => {
  const secret = env.JWT_ACCESS_SECRET;
  const secretKey = createSecretKey(secret, "utf-8");

  const { payload } = await jwtVerify(token, secretKey);
  return payload as unknown as JwtPayload;
};

export const verifyRefreshToken = async (
  token: string,
): Promise<JwtPayload> => {
  const secret = env.JWT_REFRESH_SECRET;
  const secretKey = createSecretKey(secret, "utf-8");

  const { payload } = await jwtVerify(token, secretKey);
  return payload as unknown as JwtPayload;
};
