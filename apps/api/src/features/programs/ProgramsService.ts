import type {Program, ProgramFilters, Requirement} from "@repo/types";
import type BetterSqlite3 from "better-sqlite3";

interface ProgramRow {
  id: string;
  name: string;
  university: string;
  degree_type: string;
  application_deadline: string;
}

interface RequirementRow {
  id: string;
  program_id: string;
  type: string;
  title: string;
  description: string;
  due_offset_days: number;
  required: number;
  evidence_type: string;
}

export interface ProgramsPage {
  data: Program[];
  total: number;
  page: number;
  limit: number;
}

export class ProgramsService {
  constructor(private readonly db: BetterSqlite3.Database) {}

  list(filters: ProgramFilters): ProgramsPage {
    const {search, degreeType, page, limit} = filters;
    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (search) {
      const escaped = search.replace(/[%_\\]/g, "\\$&");
      conditions.push("LOWER(p.name) LIKE ? ESCAPE '\\'");
      params.push(`%${escaped.toLowerCase()}%`);
    }
    if (degreeType) {
      conditions.push("p.degree_type = ?");
      params.push(degreeType);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = this.db
      .prepare(`SELECT * FROM programs p ${where} LIMIT ? OFFSET ?`)
      .all([...params, limit, offset]) as ProgramRow[];

    const {c: total} = this.db
      .prepare(`SELECT COUNT(*) as c FROM programs p ${where}`)
      .get(params) as {c: number};

    let requirementRows: RequirementRow[] = [];
    if (rows.length > 0) {
      const placeholders = rows.map(() => "?").join(",");
      requirementRows = this.db
        .prepare(
          `SELECT * FROM requirements WHERE program_id IN (${placeholders})`,
        )
        .all(rows.map((r) => r.id)) as RequirementRow[];
    }

    const reqByProgram = new Map<string, Requirement[]>();
    for (const row of requirementRows) {
      const list = reqByProgram.get(row.program_id) ?? [];
      list.push(this.toRequirement(row));
      reqByProgram.set(row.program_id, list);
    }

    const data = rows.map((row) =>
      this.toProgram(row, reqByProgram.get(row.id) ?? []),
    );

    return {data, total, page, limit};
  }

  getById(id: string): Program | null {
    const row = this.db
      .prepare("SELECT * FROM programs WHERE id = ?")
      .get(id) as ProgramRow | undefined;
    return row ? this.toProgram(row) : null;
  }

  getRequirements(programId: string): Requirement[] {
    const rows = this.db
      .prepare("SELECT * FROM requirements WHERE program_id = ?")
      .all(programId) as RequirementRow[];
    return rows.map((row) => this.toRequirement(row));
  }

  private toProgram(row: ProgramRow, requirements?: Requirement[]): Program {
    return {
      id: row.id,
      name: row.name,
      university: row.university,
      degreeType: row.degree_type as Program["degreeType"],
      applicationDeadline: row.application_deadline,
      requirements: requirements ?? this.getRequirements(row.id),
    };
  }

  private toRequirement(row: RequirementRow): Requirement {
    return {
      id: row.id,
      type: row.type as Requirement["type"],
      title: row.title,
      description: row.description,
      dueOffsetDays: row.due_offset_days,
      required: row.required === 1,
      evidenceType: row.evidence_type as Requirement["evidenceType"],
    };
  }
}
