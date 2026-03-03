import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";

export interface ContributionRow {
  id: number;
  building_id: string;
  building_name: string;
  resource_type: string;
  custom_resource_name?: string;
  location_detail: string;
  photo_path?: string;
  contributed_at: string;
  created_at: string;
}

interface LegacyDbData {
  nextId: number;
  contributions: ContributionRow[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const SQLITE_PATH = path.join(DATA_DIR, "contributions.db");
const LEGACY_JSON_PATH = path.join(DATA_DIR, "contributions.json");

let dbInstance: DatabaseSync | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  ensureDataDir();

  const db = new DatabaseSync(SQLITE_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      building_id TEXT NOT NULL,
      building_name TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      custom_resource_name TEXT,
      location_detail TEXT NOT NULL,
      photo_path TEXT,
      contributed_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  migrateLegacyJson(db);
  dbInstance = db;
  return db;
}

function migrateLegacyJson(db: DatabaseSync) {
  const countRow = db
    .prepare("SELECT COUNT(*) AS count FROM contributions")
    .get() as { count: number };

  if (countRow.count > 0 || !fs.existsSync(LEGACY_JSON_PATH)) {
    return;
  }

  const raw = fs.readFileSync(LEGACY_JSON_PATH, "utf-8");
  const legacyData = JSON.parse(raw) as LegacyDbData;

  const insert = db.prepare(`
    INSERT INTO contributions (
      id,
      building_id,
      building_name,
      resource_type,
      custom_resource_name,
      location_detail,
      photo_path,
      contributed_at,
      created_at
    ) VALUES (
      ?,
      ?,
      ?,
      ?,
      ?,
      ?,
      ?,
      ?,
      ?
    )
  `);

  db.exec("BEGIN");
  try {
    for (const row of legacyData.contributions) {
      insert.run(
        row.id,
        row.building_id,
        row.building_name,
        row.resource_type,
        row.custom_resource_name ?? null,
        row.location_detail,
        row.photo_path ?? null,
        row.contributed_at,
        row.created_at
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getAllContributions(): ContributionRow[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT
        id,
        building_id,
        building_name,
        resource_type,
        custom_resource_name,
        location_detail,
        photo_path,
        contributed_at,
        created_at
      FROM contributions
      ORDER BY datetime(contributed_at) DESC, id DESC
    `)
    .all() as unknown as ContributionRow[];

  return rows.map((row) => ({
    id: row.id,
    building_id: row.building_id,
    building_name: row.building_name,
    resource_type: row.resource_type,
    custom_resource_name: row.custom_resource_name ?? undefined,
    location_detail: row.location_detail,
    photo_path: row.photo_path ?? undefined,
    contributed_at: row.contributed_at,
    created_at: row.created_at,
  }));
}

export function insertContribution(
  row: Omit<ContributionRow, "id" | "created_at">
): ContributionRow {
  const db = getDb();
  const createdAt = new Date().toISOString();

  const result = db
    .prepare(`
      INSERT INTO contributions (
        building_id,
        building_name,
        resource_type,
        custom_resource_name,
        location_detail,
        photo_path,
        contributed_at,
        created_at
      ) VALUES (
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?
      )
    `)
    .run(
      row.building_id,
      row.building_name,
      row.resource_type,
      row.custom_resource_name ?? null,
      row.location_detail,
      row.photo_path ?? null,
      row.contributed_at,
      createdAt
    );

  return {
    ...row,
    id: Number(result.lastInsertRowid),
    created_at: createdAt,
  };
}
