import type {ProgramFilters} from "@repo/types";
import type {NextFunction, Request, Response} from "express";
import type {ProgramsService} from "./ProgramsService";

export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  list = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = this.programsService.list(
        res.locals.query as ProgramFilters,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const program = this.programsService.getById(req.params.id as string);
      if (!program) {
        res.status(404).json({error: "Program not found"});
        return;
      }
      res.json(program);
    } catch (err) {
      next(err);
    }
  };
}
