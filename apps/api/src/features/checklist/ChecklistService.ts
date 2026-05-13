import type {
  ChecklistItem,
  ChecklistItemUpdate,
  CreateChecklistInput,
} from "@repo/types";
import type BetterSqlite3 from "better-sqlite3";
import {randomUUID} from "crypto";
import {AppError} from "../../errors";
import type {ChecklistRow} from "./types";

export class ChecklistService {
  constructor(private readonly db: BetterSqlite3.Database) {}

  create(input: CreateChecklistInput): ChecklistItem[] {
    const program = this.db
      .prepare("SELECT application_deadline FROM programs WHERE id = ?")
      .get(input.programId) as {application_deadline: string} | undefined;

    if (!program) throw new AppError("Program not found", 404);

    const profile = this.db
      .prepare("SELECT id FROM student_profiles WHERE id = ?")
      .get(input.profileId);

    if (!profile) throw new AppError("Profile not found", 404);

    const requirements = this.db
      .prepare(
        "SELECT id, due_offset_days FROM requirements WHERE program_id = ?",
      )
      .all(input.programId) as {id: string; due_offset_days: number}[];

    const insert = this.db.prepare(
      `INSERT OR IGNORE INTO checklist_items
       (id, profile_id, program_id, requirement_id, status, due_date, notes, updated_at)
       VALUES (?, ?, ?, ?, 'pending', ?, NULL, ?)`,
    );

    const now = new Date().toISOString();

    this.db.transaction(() => {
      for (const req of requirements) {
        const dueDate = this.computeDueDate(
          program.application_deadline,
          req.due_offset_days,
        );
        insert.run(
          randomUUID(),
          input.profileId,
          input.programId,
          req.id,
          dueDate,
          now,
        );
      }
    })();

    return this.getItems(input.profileId, input.programId);
  }

  getItems(profileId: string, programId: string): ChecklistItem[] {
    const rows = this.db
      .prepare(
        "SELECT * FROM checklist_items WHERE profile_id = ? AND program_id = ? ORDER BY due_date",
      )
      .all(profileId, programId) as ChecklistRow[];
    return rows.map((row) => this.toItem(row));
  }

  updateItem(id: string, input: ChecklistItemUpdate): ChecklistItem | null {
    const existing = this.db
      .prepare("SELECT * FROM checklist_items WHERE id = ?")
      .get(id) as ChecklistRow | undefined;

    if (!existing) return null;

    const now = new Date().toISOString();

    const updated = this.db
      .prepare(
        "UPDATE checklist_items SET status=?, notes=?, updated_at=? WHERE id=? RETURNING *",
      )
      .get(
        input.status,
        input.notes ?? existing.notes,
        now,
        id,
      ) as ChecklistRow;

    return this.toItem(updated);
  }

  private computeDueDate(
    applicationDeadline: string,
    offsetDays: number,
  ): string {
    const date = new Date(applicationDeadline);
    date.setDate(date.getDate() - offsetDays);
    return date.toISOString().split("T")[0];
  }

  private toItem(row: ChecklistRow): ChecklistItem {
    return {
      id: row.id,
      profileId: row.profile_id,
      programId: row.program_id,
      requirementId: row.requirement_id,
      status: row.status as ChecklistItem["status"],
      dueDate: row.due_date,
      notes: row.notes,
      updatedAt: row.updated_at,
    };
  }
}
