import BetterSqlite3 from "better-sqlite3";
import {readFileSync} from "fs";
import {join} from "path";
import request from "supertest";
import {beforeEach, describe, expect, it} from "vitest";
import {createApp} from "../app";

function buildTestDb() {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys = ON");
  const schema = readFileSync(join(__dirname, "../db/schema.sql"), "utf-8");
  db.exec(schema);
  return db;
}

function seedProgram(db: BetterSqlite3.Database) {
  db.prepare(
    `INSERT INTO programs (id, name, university, degree_type, application_deadline)
     VALUES ('prog-test', 'Test Program', 'Test University', 'MSc', '2027-12-01')`,
  ).run();
  db.prepare(
    `INSERT INTO requirements (id, program_id, type, title, description, due_offset_days, required, evidence_type)
     VALUES ('req-test-1', 'prog-test', 'document', 'Transcripts', 'Official transcripts', 60, 1, 'upload'),
            ('req-test-2', 'prog-test', 'essay',    'Statement',   'Personal statement',   30, 1, 'text')`,
  ).run();
}

const validProfile = {
  name: "Jane Doe",
  email: "jane@example.com",
  educationLevel: "bachelors",
  gpa: 3.8,
  testScores: {},
  targetTerm: "Fall 2027",
};

describe("POST /api/checklist", () => {
  let app: ReturnType<typeof createApp>;
  let profileId: string;

  beforeEach(async () => {
    const db = buildTestDb();
    seedProgram(db);
    app = createApp(db);

    const res = await request(app).post("/api/profiles").send(validProfile);
    profileId = res.body.id;
  });

  it("generates one checklist item per requirement and returns them", async () => {
    const res = await request(app)
      .post("/api/checklist")
      .send({profileId, programId: "prog-test"});

    expect(res.status).toBe(201);
    expect(res.body).toHaveLength(2);

    const item = res.body[0];
    expect(item).toMatchObject({
      profileId,
      programId: "prog-test",
      status: "pending",
    });
    expect(typeof item.id).toBe("string");
    expect(typeof item.dueDate).toBe("string");
  });

  it("is idempotent — selecting the same program twice does not duplicate items", async () => {
    await request(app)
      .post("/api/checklist")
      .send({profileId, programId: "prog-test"})
      .expect(201);

    const second = await request(app)
      .post("/api/checklist")
      .send({profileId, programId: "prog-test"});

    expect(second.status).toBe(201);
    expect(second.body).toHaveLength(2);
  });

  it("returns 404 when the program does not exist", async () => {
    const res = await request(app)
      .post("/api/checklist")
      .send({profileId, programId: "nonexistent"});

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Program not found");
  });
});
