import { Request, Response } from "express";
import {
  AccountDetails,
  createBusinessAcount,
} from "../../service/business.service/account.service.ts";
import {
  generateAccessToken,
  generateRefreshToken,
  JwtPayload,
} from "../../utils/jwt.ts";
import db from "../../db/connection.ts";
import { eq } from "drizzle-orm";
import { users } from "../../db/schema.ts";
import bcrypt from "bcrypt";

export const registerBusiness = async (req: Request, res: Response) => {
  try {
    const accountDetails: AccountDetails = req.body;
    const { user, profile, business } =
      await createBusinessAcount(accountDetails);
    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      status: user.status,
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    res
      .status(201)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: true,
      })
      .json({
        message: "Account created successfully",
        user: { ...user, ...profile },
        business,
        accessToken,
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server fail to process" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const credential = req.body;

    const user = await db.query.users.findFirst({
      where: eq(users.email, credential.email),
    });

    if (!user) {
      return res.status(401).json({
        error: "invalid credential",
      });
    }

    const verifyPassword = await bcrypt.compare(
      credential.password,
      user.password,
    );

    if (!verifyPassword) {
      return res.status(401).json({
        error: "invalid credential",
      });
    }

    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      status: user.status,
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    const { password, ...safeUser } = user;
    return res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
      })
      .json({
        user: { ...safeUser },
        accessToken,
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: "server process fail",
    });
  }
};
