import { asyncHandler } from "../utils/asyncHandler";
import { currentUserId } from "../utils/auth";
import { validated } from "../middlewares/validate";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema";
import * as authService from "../services/auth.service";

export const register = asyncHandler(async (req, res) => {
  res.status(201).json(await authService.register(validated<RegisterInput>(req)));
});

export const login = asyncHandler(async (req, res) => {
  res.json(await authService.login(validated<LoginInput>(req)));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: await authService.getMe(currentUserId(req)) });
});
