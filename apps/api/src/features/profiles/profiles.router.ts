import {ProfileInputSchema} from "@repo/types";
import {Router} from "express";
import {validateBody} from "../../middleware/validate";
import {ProfilesController} from "./ProfilesController";
import {ProfilesService} from "./ProfilesService";

export function createProfilesRouter(profilesService: ProfilesService): Router {
  const controller = new ProfilesController(profilesService);
  const router = Router();

  router.post("/", validateBody(ProfileInputSchema), controller.create);
  router.get("/:id", controller.getById);
  router.patch(
    "/:id",
    validateBody(ProfileInputSchema.partial()),
    controller.update,
  );

  return router;
}
