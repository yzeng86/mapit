import fs from "fs";
import path from "path";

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

interface DbData {
  nextId: number;
  contributions: ContributionRow[];
}

const DB_PATH = path.join(process.cwd(), "data", "contributions.json");

function ensureFile() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify({ nextId: 1, contributions: [] }, null, 2),
      "utf-8"
    );
  }
}

function readDb(): DbData {
  ensureFile();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as DbData;
}

function writeDb(data: DbData) {
  ensureFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export function getAllContributions(): ContributionRow[] {
  const data = readDb();
  return data.contributions.sort(
    (a, b) =>
      new Date(b.contributed_at).getTime() -
      new Date(a.contributed_at).getTime()
  );
}

export function insertContribution(
  row: Omit<ContributionRow, "id" | "created_at">
): ContributionRow {
  const data = readDb();
  const newRow: ContributionRow = {
    ...row,
    id: data.nextId,
    created_at: new Date().toISOString(),
  };
  data.contributions.push(newRow);
  data.nextId += 1;
  writeDb(data);
  return newRow;
}
