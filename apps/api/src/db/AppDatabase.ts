import BetterSqlite3 from "better-sqlite3";
import {readFileSync} from "fs";
import {join} from "path";

export class AppDatabase {
  private static instance: BetterSqlite3.Database | null = null;

  private constructor() {}

  static getInstance(): BetterSqlite3.Database {
    if (!AppDatabase.instance) {
      const db = new BetterSqlite3(join(process.cwd(), "admissions.db"));
      db.pragma("journal_mode = WAL");
      db.pragma("foreign_keys = ON");

      const schema = readFileSync(join(__dirname, "schema.sql"), "utf-8");
      db.exec(schema);

      AppDatabase.instance = db;
    }
    return AppDatabase.instance;
  }
}
