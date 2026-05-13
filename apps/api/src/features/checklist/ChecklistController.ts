import type {
  ChecklistItem,
  ChecklistItemUpdate,
  CreateChecklistInput,
  Requirement,
} from "@repo/types";
import type {NextFunction, Request, Response} from "express";
import type {ProgramsService} from "../programs/ProgramsService";
import type {ChecklistService} from "./ChecklistService";
import type {ReadinessService} from "./ReadinessService";

export class ChecklistController {
  constructor(
    private readonly checklistService: ChecklistService,
    private readonly programsService: ProgramsService,
    private readonly readinessService: ReadinessService,
  ) {}

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const items = this.checklistService.create(
        req.body as CreateChecklistInput,
      );
      res.status(201).json(items);
    } catch (err) {
      next(err);
    }
  };

  getItems = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const {profileId, programId} = res.locals.query as {
        profileId: string;
        programId: string;
      };
      const items = this.checklistService.getItems(profileId, programId);
      res.json(items);
    } catch (err) {
      next(err);
    }
  };

  updateItem = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const item = this.checklistService.updateItem(
        req.params.id as string,
        req.body as ChecklistItemUpdate,
      );
      if (!item) {
        res.status(404).json({error: "Checklist item not found"});
        return;
      }
      res.json(item);
    } catch (err) {
      next(err);
    }
  };

  getReadiness = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const {profileId, programId} = res.locals.query as {
        profileId: string;
        programId: string;
      };
      const {items, requirements} = this.fetchContext(profileId, programId);
      res.json(this.readinessService.buildReadiness(requirements, items));
    } catch (err) {
      next(err);
    }
  };

  getTimeline = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const {profileId, programId} = res.locals.query as {
        profileId: string;
        programId: string;
      };
      const {items, requirements} = this.fetchContext(profileId, programId);
      res.json(this.readinessService.buildTimeline(requirements, items));
    } catch (err) {
      next(err);
    }
  };

  private fetchContext(
    profileId: string,
    programId: string,
  ): {items: ChecklistItem[]; requirements: Requirement[]} {
    return {
      items: this.checklistService.getItems(profileId, programId),
      requirements: this.programsService.getRequirements(programId),
    };
  }
}
