import type {ProfileInput} from "@repo/types";
import type {NextFunction, Request, Response} from "express";
import type {ProfilesService} from "./ProfilesService";

export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const profile = this.profilesService.getById(req.params.id as string);
      if (!profile) {
        res.status(404).json({error: "Profile not found"});
        return;
      }
      res.json(profile);
    } catch (err) {
      next(err);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const profile = this.profilesService.create(req.body as ProfileInput);
      res.status(201).json(profile);
    } catch (err) {
      next(err);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const profile = this.profilesService.update(
        req.params.id as string,
        req.body as Partial<ProfileInput>,
      );
      if (!profile) {
        res.status(404).json({error: "Profile not found"});
        return;
      }
      res.json(profile);
    } catch (err) {
      next(err);
    }
  };
}
