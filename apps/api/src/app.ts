import type BetterSqlite3 from "better-sqlite3";
import cors from "cors";
import express from "express";
import {createChecklistRouter} from "./features/checklist/checklist.router";
import {ChecklistService} from "./features/checklist/ChecklistService";
import {ReadinessService} from "./features/checklist/ReadinessService";
import {createProfilesRouter} from "./features/profiles/profiles.router";
import {ProfilesService} from "./features/profiles/ProfilesService";
import {createProgramsRouter} from "./features/programs/programs.router";
import {ProgramsService} from "./features/programs/ProgramsService";
import {errorHandler} from "./middleware/errorHandler";

export function createApp(db: BetterSqlite3.Database) {
  const programsService = new ProgramsService(db);
  const profilesService = new ProfilesService(db);
  const checklistService = new ChecklistService(db);
  const readinessService = new ReadinessService();

  const app = express();

  app.use(cors({origin: "http://localhost:3000"}));
  app.use(express.json());

  app.use("/api/programs", createProgramsRouter(programsService));
  app.use("/api/profiles", createProfilesRouter(profilesService));
  app.use(
    "/api/checklist",
    createChecklistRouter(checklistService, programsService, readinessService),
  );

  app.use(errorHandler);

  return app;
}
