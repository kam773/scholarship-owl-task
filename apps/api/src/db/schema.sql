CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  university TEXT NOT NULL,
  degree_type TEXT NOT NULL,
  application_deadline TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS requirements (
  id TEXT PRIMARY KEY,
  program_id TEXT NOT NULL REFERENCES programs(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  due_offset_days INTEGER NOT NULL,
  required INTEGER NOT NULL DEFAULT 1,
  evidence_type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  education_level TEXT NOT NULL,
  gpa REAL NOT NULL,
  test_scores TEXT NOT NULL DEFAULT '{}',
  target_term TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES student_profiles(id),
  program_id TEXT NOT NULL REFERENCES programs(id),
  requirement_id TEXT NOT NULL REFERENCES requirements(id),
  status TEXT NOT NULL DEFAULT 'pending',
  due_date TEXT NOT NULL,
  notes TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE(profile_id, program_id, requirement_id)
);
