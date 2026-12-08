import { Request, Response, NextFunction } from "express";
import { JwtPayload, verifyAccessToken } from "../utils/jwt.ts";
import db from "../db/connection.ts";
import { eq } from "drizzle-orm";
import { Businesses, businesses } from "../db/schema.ts";
import { error } from "node:console";

export interface AuthRequest extends Request {
  user?: {
    payload: JwtPayload;
    business: Businesses[];
  };
}

export const authUserRequest = () => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers["authorization"]?.split(" ");
      const accessToken = authHeader && authHeader[1];

      if (!accessToken) {
        return res.status(401).json({
          error: "Unauthorized Access",
        });
      }

      const payload = await verifyAccessToken(accessToken);

      const business = await db.query.businesses.findMany({
        where: eq(businesses.id, payload.id),
      });

      req.user = { payload, business };
      next();
    } catch (error) {
      console.log(error);
      return res.status(401).json({
        error: "Unauthorized Access",
      });
    }
  };
};

export const authBusinessRequest = () => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userRequest = req.body;
      const user = req.user;

      const businessId = user?.business.some((bus) => {
        bus.id === userRequest.user.businessId;
      });

      if (!businessId) {
        const error = new Error();
        error.message = "Unathorized Business Access";
        error.name = "Business Authurization";

        throw error;
      }

      next();
    } catch (error) {
      console.log(error);

      if (error instanceof Error) {
        return res.status(401).json({
          error: error.name,
          message: error.message,
        });
      }

      return res.status(500).json({
        error: error,
        message: "Server Unable To Process",
      });
    }
  };
};
