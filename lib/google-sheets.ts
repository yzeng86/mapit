export interface ResourceRecord {
  building_name: string;
  resource_type: string;
  detailed_location: string;
  photo_url?: string;
  data_date: string;
}

export interface NewResourceInput {
  building_name: string;
  resource_type: string;
  detailed_location: string;
  photo_url?: string;
}

interface GoogleVizResponse {
  table?: {
    cols?: Array<{ id?: string; label?: string }>;
    rows?: Array<{ c?: Array<{ v?: unknown } | null> }>;
  };
}

const READ_ENDPOINT_ENV = "GOOGLE_SHEETS_ENDPOINT";
const WRITE_ENDPOINT_ENV = "GOOGLE_SHEETS_WRITE_ENDPOINT";
const POST_FORMAT_ENV = "GOOGLE_SHEETS_POST_FORMAT";
const DEFAULT_PUBLIC_READ_ENDPOINT =
  "https://docs.google.com/spreadsheets/d/19bklHx0CWJHF12Z2lNgJXubdWEGHekMxXDitawMe-80/gviz/tq?tqx=out:json";
const DEFAULT_PUBLIC_WRITE_ENDPOINT = "https://sheetdb.io/api/v1/qgi70vesdmvzc";

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

function normalizeDateLikeString(value: string): string {
  const trimmed = value.trim();
  const gvizDateMatch = trimmed.match(/^Date\((\d+),\s*(\d+),\s*(\d+)\)$/);
  if (!gvizDateMatch) {
    return trimmed;
  }

  const [, yearRaw, monthRaw, dayRaw] = gvizDateMatch;
  const year = Number(yearRaw);
  const month = Number(monthRaw) + 1;
  const day = Number(dayRaw);
  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return trimmed;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function normalizeCellValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return normalizeDateLikeString(value);
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).trim();
}

function parseGoogleVizText(raw: string): GoogleVizResponse | null {
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace < 0 || lastBrace <= firstBrace) {
    return null;
  }

  try {
    return JSON.parse(raw.slice(firstBrace, lastBrace + 1)) as GoogleVizResponse;
  } catch {
    return null;
  }
}

function extractRowsFromGoogleViz(payload: GoogleVizResponse): Record<string, string>[] {
  const cols = payload.table?.cols ?? [];
  const rows = payload.table?.rows ?? [];

  return rows.map((row) => {
    const output: Record<string, string> = {};
    const cells = row.c ?? [];
    for (let i = 0; i < cols.length; i += 1) {
      const key = normalizeKey(cols[i]?.label || cols[i]?.id || `col_${i}`);
      output[key] = normalizeCellValue(cells[i]?.v);
    }
    return output;
  });
}

function normalizeObjectRow(row: Record<string, unknown>): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [rawKey, value] of Object.entries(row)) {
    output[normalizeKey(rawKey)] = normalizeCellValue(value);
  }
  return output;
}

function pluck(row: Record<string, string>, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[normalizeKey(key)];
    if (value && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function isEmptyRow(resource: ResourceRecord): boolean {
  return (
    resource.building_name === "" &&
    resource.resource_type === "" &&
    resource.detailed_location === "" &&
    resource.photo_url === undefined &&
    resource.data_date === ""
  );
}

function toResourceRecord(row: Record<string, string>): ResourceRecord | null {
  const record: ResourceRecord = {
    building_name: pluck(row, "building_name"),
    resource_type: pluck(row, "resource_type"),
    detailed_location: pluck(row, "detailed_location", "location_detail"),
    photo_url: pluck(row, "photo_url") || undefined,
    data_date: pluck(row, "data_date", "contributed_at"),
  };

  if (isEmptyRow(record)) {
    return null;
  }
  if (!record.building_name || !record.resource_type || !record.detailed_location || !record.data_date) {
    return null;
  }
  return record;
}

async function decodeRowsFromEndpoint(endpoint: string): Promise<Record<string, string>[]> {
  const response = await fetch(endpoint, { method: "GET", cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet data (${response.status} ${response.statusText}).`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const jsonPayload = (await response.json()) as unknown;
    if (Array.isArray(jsonPayload)) {
      return jsonPayload
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map(normalizeObjectRow);
    }
    if (
      jsonPayload &&
      typeof jsonPayload === "object" &&
      Array.isArray((jsonPayload as { data?: unknown }).data)
    ) {
      return ((jsonPayload as { data: unknown[] }).data ?? [])
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map(normalizeObjectRow);
    }
  }

  const rawBody = await response.text();
  try {
    const parsed = JSON.parse(rawBody) as unknown;
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map(normalizeObjectRow);
    }
  } catch {
    // Continue to Google Visualization parsing fallback.
  }

  const gvizPayload = parseGoogleVizText(rawBody);
  if (gvizPayload) {
    return extractRowsFromGoogleViz(gvizPayload);
  }

  throw new Error("Unable to parse Google Sheets endpoint response.");
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function fetchResources(): Promise<ResourceRecord[]> {
  try {
    const endpoint = process.env[READ_ENDPOINT_ENV]?.trim() || DEFAULT_PUBLIC_READ_ENDPOINT;
    const normalizedRows = await decodeRowsFromEndpoint(endpoint);
    return normalizedRows
      .map(toResourceRecord)
      .filter((row): row is ResourceRecord => row !== null);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`fetchResources failed: ${message}`);
  }
}

export async function addResource(resource: NewResourceInput): Promise<ResourceRecord> {
  const buildingName = resource.building_name?.trim();
  const resourceType = resource.resource_type?.trim();
  const detailedLocation = resource.detailed_location?.trim();
  const photoUrl = resource.photo_url?.trim() || undefined;

  if (!buildingName || !resourceType || !detailedLocation) {
    throw new Error("building_name, resource_type, and detailed_location are required.");
  }

  const dataDate = todayIsoDate();
  const record: ResourceRecord = {
    building_name: buildingName,
    resource_type: resourceType,
    detailed_location: detailedLocation,
    photo_url: photoUrl,
    data_date: dataDate,
  };

  const writeEndpoint =
    process.env[WRITE_ENDPOINT_ENV]?.trim() ||
    process.env[READ_ENDPOINT_ENV]?.trim() ||
    DEFAULT_PUBLIC_WRITE_ENDPOINT;
  const postFormat = (process.env[POST_FORMAT_ENV] || "sheetdb").trim().toLowerCase();
  const payload =
    postFormat === "raw"
      ? record
      : {
          data: [record],
        };

  try {
    const response = await fetch(writeEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      throw new Error(
        `Failed to write sheet data (${response.status} ${response.statusText})${details ? `: ${details}` : ""}`
      );
    }

    return record;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`addResource failed: ${message}`);
  }
}
