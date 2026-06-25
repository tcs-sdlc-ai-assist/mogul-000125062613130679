import initSqlJs, { Database as SqlJsDatabase } from "sql.js";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "../config";

let db: SqlJsDatabase | null = null;

// ─── Statement Wrapper ──────────────────────────────────────────────
// Provides a better-sqlite3-compatible .get() / .all() / .run() API
// on top of sql.js's lower-level prepared-statement interface.

class StatementWrapper {
  constructor(
    private _db: SqlJsDatabase,
    private sql: string,
  ) {}

  get(...params: unknown[]): unknown {
    const stmt = this._db.prepare(this.sql);
    stmt.bind(params as any[]);
    if (stmt.step()) {
      const columns = stmt.getColumnNames();
      const values = stmt.get();
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        row[col] = values[i];
      });
      stmt.free();
      return row;
    }
    stmt.free();
    return undefined;
  }

  all(...params: unknown[]): unknown[] {
    const results: Record<string, unknown>[] = [];
    const stmt = this._db.prepare(this.sql);
    stmt.bind(params as any[]);
    while (stmt.step()) {
      const columns = stmt.getColumnNames();
      const values = stmt.get();
      const row: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        row[col] = values[i];
      });
      results.push(row);
    }
    stmt.free();
    return results;
  }

  run(
    ...params: unknown[]
  ): { changes: number; lastInsertRowid: number | bigint } {
    this._db.run(this.sql, params as any[]);
    const changes = this._db.getRowsModified();
    const lastIdResult = this._db.exec(
      "SELECT last_insert_rowid() as id",
    );
    const lastInsertRowid =
      lastIdResult.length > 0
        ? (lastIdResult[0].values[0][0] as number)
        : 0;
    // Persist to disk after mutations
    saveToFile();
    return { changes, lastInsertRowid };
  }
}

// ─── File Persistence ───────────────────────────────────────────────

function saveToFile(): void {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  mkdirSync(dirname(config.databasePath), { recursive: true });
  writeFileSync(config.databasePath, buffer);
}

// ─── Public Interface ───────────────────────────────────────────────

export interface DbWrapper {
  prepare(sql: string): StatementWrapper;
  exec(sql: string): void;
  pragma(str: string): void;
}

/**
 * Initialise the sql.js WASM engine and open (or create) the database file.
 * Must be awaited once before any call to `getDb()`.
 */
export async function initDb(): Promise<void> {
  if (db) return;

  const SQL = await initSqlJs();
  const dbPath = config.databasePath;
  mkdirSync(dirname(dbPath), { recursive: true });

  if (existsSync(dbPath)) {
    const buffer = readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // sql.js doesn't support WAL (in-memory / single-process), but we
  // still set foreign keys so constraint enforcement works.
  db.run("PRAGMA foreign_keys = ON");
}

/**
 * Return a thin wrapper around the sql.js `Database` that exposes the
 * same `.prepare()` / `.exec()` / `.pragma()` surface the rest of the
 * codebase expects (mirrors better-sqlite3's synchronous API).
 */
export function getDb(): DbWrapper {
  if (!db) {
    throw new Error("Database not initialized. Call initDb() first.");
  }

  return {
    prepare(sql: string) {
      return new StatementWrapper(db!, sql);
    },
    exec(sql: string) {
      db!.run(sql);
      saveToFile();
    },
    pragma(str: string) {
      db!.run(`PRAGMA ${str}`);
    },
  };
}
