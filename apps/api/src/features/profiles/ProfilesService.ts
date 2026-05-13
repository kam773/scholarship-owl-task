import type {ProfileInput, StudentProfile} from "@repo/types";
import type BetterSqlite3 from "better-sqlite3";
import {randomUUID} from "crypto";
import {AppError} from "../../errors";

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  education_level: string;
  gpa: number;
  test_scores: string;
  target_term: string;
  created_at: string;
}

export class ProfilesService {
  constructor(private readonly db: BetterSqlite3.Database) {}

  create(input: ProfileInput): StudentProfile {
    const id = randomUUID();
    const now = new Date().toISOString();

    try {
      this.db
        .prepare(
          `INSERT INTO student_profiles
           (id, name, email, education_level, gpa, test_scores, target_term, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          input.name,
          input.email,
          input.educationLevel,
          input.gpa,
          JSON.stringify(input.testScores),
          input.targetTerm,
          now,
        );
    } catch (err) {
      if (
        err instanceof Error &&
        err.message.includes("UNIQUE constraint failed")
      ) {
        throw new AppError("Email already registered", 409);
      }
      throw err;
    }

    return this.getById(id)!;
  }

  update(id: string, input: Partial<ProfileInput>): StudentProfile | null {
    const existing = this.db
      .prepare("SELECT * FROM student_profiles WHERE id = ?")
      .get(id) as ProfileRow | undefined;
    if (!existing) return null;

    const updated = this.db
      .prepare(
        `UPDATE student_profiles
         SET name=?, email=?, education_level=?, gpa=?, test_scores=?, target_term=?
         WHERE id=? RETURNING *`,
      )
      .get(
        input.name ?? existing.name,
        input.email ?? existing.email,
        input.educationLevel ?? existing.education_level,
        input.gpa ?? existing.gpa,
        input.testScores
          ? JSON.stringify(input.testScores)
          : existing.test_scores,
        input.targetTerm ?? existing.target_term,
        id,
      ) as ProfileRow;

    return this.toProfile(updated);
  }

  getById(id: string): StudentProfile | null {
    const row = this.db
      .prepare("SELECT * FROM student_profiles WHERE id = ?")
      .get(id) as ProfileRow | undefined;
    return row ? this.toProfile(row) : null;
  }

  private toProfile(row: ProfileRow): StudentProfile {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      educationLevel: row.education_level as StudentProfile["educationLevel"],
      gpa: row.gpa,
      testScores: JSON.parse(row.test_scores),
      targetTerm: row.target_term,
      createdAt: row.created_at,
    };
  }
}
