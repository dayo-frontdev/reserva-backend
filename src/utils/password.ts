import bcrypt from "bcrypt";
import env from "../env.ts";

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, env.BCRYPT_ROUND);
};

export const passwordFormatRules = (password: string) => {
  const errors = [];

  const capCheck = /(?=.*[A-Z])/;
  const smallCheck = /(?=.*[a-z])/;
  const numberCheck = /(?=.*\d)/;
  const specialCharacterCheck = /(?=.*[^A-Za-z0-9])/;
  const lengthCheck = /.{8,}/;

  if (!lengthCheck.test(password)) {
    errors.push("password too short");
  }

  if (!capCheck.test(password)) {
    errors.push("password must contain captial letter");
  }

  if (!smallCheck.test(password)) {
    errors.push("password must contain small letter");
  }

  if (!numberCheck.test(password)) {
    errors.push("password must contain at least one digit");
  }

  if (!specialCharacterCheck.test(password)) {
    errors.push("password must contain at least one character");
  }

  return errors;
};
