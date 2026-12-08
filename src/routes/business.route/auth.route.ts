import { Router } from "express";
import {
  validateBody,
  validatePasswordFormat,
} from "../../middleware/validation.ts";
import z from "zod";
import {
  addressInsertSchema,
  businessInsertSchema,
  profileInsertSchema,
  userInsertSchema,
} from "../../db/schema.ts";
import { registerBusiness } from "../../controller/business.controller/auth.controller.ts";

const router = Router();

export const createAccountSchema = z
  .object({
    user: userInsertSchema.omit({ id: true, status: true }).strict(),
    profile: profileInsertSchema.omit({ userId: true }).strict(),
    business: businessInsertSchema.omit({ userId: true }).strict(),
    address: addressInsertSchema.omit({ businessId: true }).strict(),
  })
  .strict();

router.post(
  "/auth/v1/business-account/create",
  validateBody(createAccountSchema),
  validatePasswordFormat(),
  registerBusiness,
);

export default router;
