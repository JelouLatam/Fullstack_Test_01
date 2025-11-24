import bcrypt from "bcryptjs";

export const hashPassword = async (pwd: string) => {
  return bcrypt.hash(pwd, 10);
};

export const comparePassword = async (pwd: string, hash: string) => {
  return bcrypt.compare(pwd, hash);
};
