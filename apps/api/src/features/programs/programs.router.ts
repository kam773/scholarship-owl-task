import {ProgramFiltersSchema} from "@repo/types";
import {Router} from "express";
import {validateQuery} from "../../middleware/validate";
import {ProgramsController} from "./ProgramsController";
import {ProgramsService} from "./ProgramsService";

export function createProgramsRouter(programsService: ProgramsService): Router {
  const controller = new ProgramsController(programsService);
  const router = Router();

  router.get("/", validateQuery(ProgramFiltersSchema), controller.list);
  router.get("/:id", controller.getById);

  return router;
}
