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

const validProfile = {
  name: "Jane Doe",
  email: "jane@example.com",
  educationLevel: "bachelors",
  gpa: 3.8,
  testScores: {sat: 1450},
  targetTerm: "Fall 2027",
};

describe("POST /api/profiles", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp(buildTestDb());
  });

  it("creates a new profile and returns 201 with the profile object", async () => {
    const res = await request(app).post("/api/profiles").send(validProfile);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: validProfile.name,
      email: validProfile.email,
      educationLevel: validProfile.educationLevel,
      gpa: validProfile.gpa,
      testScores: validProfile.testScores,
      targetTerm: validProfile.targetTerm,
    });
    expect(typeof res.body.id).toBe("string");
    expect(typeof res.body.createdAt).toBe("string");
  });

  it("returns 422 when required fields are missing", async () => {
    const res = await request(app)
      .post("/api/profiles")
      .send({name: "Only Name"});

    expect(res.status).toBe(422);
    expect(res.body).toHaveProperty("error", "Validation failed");
    expect(res.body).toHaveProperty("details");
  });

  it("returns 422 when GPA is out of range", async () => {
    const res = await request(app)
      .post("/api/profiles")
      .send({...validProfile, gpa: 5.5});

    expect(res.status).toBe(422);
    expect(res.body).toHaveProperty("error", "Validation failed");
  });

  it("returns 409 when the email is already registered", async () => {
    const db = buildTestDb();
    app = createApp(db);

    await request(app).post("/api/profiles").send(validProfile).expect(201);

    const res = await request(app)
      .post("/api/profiles")
      .send({...validProfile, name: "Other Person"});

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty("error", "Email already registered");
  });
});

describe("PATCH /api/profiles/:id", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp(buildTestDb());
  });

  it("updates an existing profile and returns the updated data", async () => {
    const createRes = await request(app)
      .post("/api/profiles")
      .send(validProfile)
      .expect(201);
    const {id} = createRes.body;

    const res = await request(app)
      .patch(`/api/profiles/${id}`)
      .send({name: "Jane Smith", gpa: 3.9});

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Jane Smith");
    expect(res.body.gpa).toBe(3.9);
    expect(res.body.email).toBe(validProfile.email);
  });

  it("returns 404 when the profile does not exist", async () => {
    const res = await request(app)
      .patch("/api/profiles/nonexistent-id")
      .send({name: "Ghost"});

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Profile not found");
  });
});
