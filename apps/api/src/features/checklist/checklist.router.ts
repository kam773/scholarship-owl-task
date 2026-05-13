import {ChecklistItemUpdateSchema, CreateChecklistSchema} from "@repo/types";
import {Router} from "express";
import {z} from "zod";
import {validateBody, validateQuery} from "../../middleware/validate";
import type {ProgramsService} from "../programs/ProgramsService";
import {ChecklistController} from "./ChecklistController";
import {ChecklistService} from "./ChecklistService";
import {ReadinessService} from "./ReadinessService";

const ReadinessQuerySchema = z.object({
  profileId: z.string().min(1),
  programId: z.string().min(1),
});

export function createChecklistRouter(
  checklistService: ChecklistService,
  programsService: ProgramsService,
  readinessService: ReadinessService,
): Router {
  const controller = new ChecklistController(
    checklistService,
    programsService,
    readinessService,
  );
  const router = Router();

  router.get(
    "/readiness",
    validateQuery(ReadinessQuerySchema),
    controller.getReadiness,
  );
  router.get(
    "/timeline",
    validateQuery(ReadinessQuerySchema),
    controller.getTimeline,
  );
  router.get("/", validateQuery(ReadinessQuerySchema), controller.getItems);
  router.post("/", validateBody(CreateChecklistSchema), controller.create);
  router.patch(
    "/:id",
    validateBody(ChecklistItemUpdateSchema),
    controller.updateItem,
  );

  return router;
}
