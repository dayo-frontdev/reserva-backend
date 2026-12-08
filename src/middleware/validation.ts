import { ZodError, type ZodType } from "zod";
import { Request, Response, NextFunction } from "express";
import { passwordFormatRules } from "../utils/password.ts";
import { AccountDetails } from "../service/business.service/account.service.ts";

export const validateBody = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validate = schema.parse(req.body);
      req.body = validate;
      next();
    } catch (error) {
      console.log(error);

      if (error instanceof ZodError) {
        return res.status(400).json({
          error: "validation failed",
          details: error.issues.map((err) => ({
            field: err.path.join(","),
            message: err.message,
          })),
        });
      }
    }
  };
};

export const validatePasswordFormat = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const { user }: AccountDetails = req.body;

      const password = user.password;

      const checkPasswordFormat = passwordFormatRules(password);

      if (checkPasswordFormat.length > 0) {
        const error = new Error();
        error.name = "PASSWORD FORMAT ERROR";
        error.cause = checkPasswordFormat;
        throw error;
      }
      next();
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({
          error: error.name,
          field: error.cause,
        });
      }
      throw error;
    }
  };
};
