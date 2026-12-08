import z from "zod";
import db from "../../db/connection.ts";
import { addresses, businesses, profiles, users } from "../../db/schema.ts";
import { createAccountSchema } from "../../routes/business.route/auth.route.ts";
import { hashPassword } from "../../utils/password.ts";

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

      await tx
        .insert(profiles)
        .values({ ...accountDetails.profile, userId: newUser.id })
        .returning();

      const [userBusiness] = await tx
        .insert(businesses)
        .values({ ...accountDetails.business, userId: newUser.id })
        .returning({ id: businesses.id, businessStatus: businesses.status });

      await tx
        .insert(addresses)
        .values({ ...accountDetails.address, businessId: userBusiness.id })
        .returning();

      return {
        user: newUser,
        business: userBusiness,
      };
    });

    return newBusinessAccount;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
