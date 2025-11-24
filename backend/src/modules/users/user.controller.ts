import { Request, Response } from "express";
import { apiResponse } from "../../utils/apiRespose";
import { UserStatsService } from "./user.stats.service";
const statsService = new UserStatsService();

export class UserController {
  async stats(req: Request, res: Response) {
    try {
      const stats = await statsService.getStats(req.user!.id);
      return res.json(apiResponse(true, "User stats", stats));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }
}
