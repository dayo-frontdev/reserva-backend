import z from "zod";
import db from "../../db/connection.ts";
import {
  addresses,
  businesses,
  businessStatus,
  profiles,
  users,
} from "../../db/schema.ts";
import { createAccountSchema } from "../../routes/business.route/auth.route.ts";
import { hashPassword } from "../../utils/password.ts";
import { id } from "zod/locales";

export type AccountDetails = z.infer<typeof createAccountSchema>;

export const createBusinessAcount = async (accountDetails: AccountDetails) => {
  try {
    const password = await hashPassword(accountDetails.user.password);
    const newBusinessAccount = await db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(users)
        .values({ ...accountDetails.user, password })
        .returning({
          id: users.id,
          email: users.email,
          status: users.status,
        });

      const [profile] = await tx
        .insert(profiles)
        .values({ ...accountDetails.profile, userId: newUser.id })
        .returning({
          firstName: profiles.firstName,
          lastName: profiles.lastName,
        });

      const [userBusiness] = await tx
        .insert(businesses)
        .values({ ...accountDetails.business, userId: newUser.id })
        .returning({
          id: businesses.id,
          businessName: businesses.businessName,
          businessStatus: businesses.status,
        });

      await tx
        .insert(addresses)
        .values({ ...accountDetails.address, businessId: userBusiness.id })
        .returning();

      return {
        user: newUser,
        profile,
        business: userBusiness,
      };
    });

    return newBusinessAccount;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
