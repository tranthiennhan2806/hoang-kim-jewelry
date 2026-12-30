import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { google, sheets_v4 } from "googleapis";
import { seed } from "./seed";

/**
 * Mỗi "bảng" là một tab trong Google Sheet: cột A = id, cột B = JSON, các cột sau để người đọc.
 * Chưa cấu hình Google thì lưu vào .data/*.json (chỉ để chạy thử).
 */
export type Table = "SanPham" | "DonHang" | "GiaVang" | "CaiDat";
type Row = { id: string };

const COLUMNS: Record<Table, string[]> = {
  SanPham: ["name", "category", "price", "stock", "visible"],
  DonHang: ["createdAt", "customer", "phone", "total", "status"],
  GiaVang: ["type", "buy", "sell"],
  CaiDat: ["shopName", "hotline"],
};

export const useSheets = Boolean(
  process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.SPREADSHEET_ID
);

const spreadsheetId = process.env.SPREADSHEET_ID!;
let client: sheets_v4.Sheets | null = null;
function api() {
  client ??= google.sheets({
    version: "v4",
    auth: new google.auth.JWT({
      email: process.env.GOOGLE_CLIENT_EMAIL,
      key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    }),
  });
  return client;
}

// Cache ngắn để không vượt giới hạn số lần đọc của Sheets API
const cache = new Map<Table, { at: number; rows: Row[] }>();
const TTL = 30_000;

// Ghi tuần tự trong một tiến trình, tránh hai lần ghi đè nhau
let queue: Promise<unknown> = Promise.resolve();
export function locked<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
}

const file = (t: Table) => path.join(process.cwd(), ".data", `${t}.json`);

// Mỗi tab chỉ kiểm tra một lần cho mỗi tiến trình
const tabs = new Map<Table, Promise<void>>();
function ensureTab(table: Table) {
  let p = tabs.get(table);
  if (!p) {
    p = createTab(table).catch((e) => { tabs.delete(table); throw e; });
    tabs.set(table, p);
  }
  return p;
}

async function createTab(table: Table) {
  const meta = await api().spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
  if (meta.data.sheets?.some((s) => s.properties?.title === table)) return;
  await api().spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests: [{ addSheet: { properties: { title: table } } }] },
  });
  await write(table, seed[table] as Row[]);
}

const toCells = (table: Table, r: Row) => [
  r.id, JSON.stringify(r), ...COLUMNS[table].map((c) => String((r as unknown as Record<string, unknown>)[c] ?? "")),
];

async function write(table: Table, rows: Row[]) {
  if (!useSheets) {
    await fs.mkdir(path.dirname(file(table)), { recursive: true });
    await fs.writeFile(file(table), JSON.stringify(rows, null, 2));
  } else {
    const cols = COLUMNS[table];
    const values = [["id", "data", ...cols], ...rows.map((r) => toCells(table, r))];
    // RAW: dữ liệu khách nhập không bao giờ bị hiểu thành công thức
    await api().spreadsheets.values.update({
      spreadsheetId, range: `${table}!A1`, valueInputOption: "RAW", requestBody: { values },
    });
    // Xóa các dòng thừa sau khi đã ghi xong, để lỗi giữa chừng không làm mất dữ liệu
    await api().spreadsheets.values.clear({ spreadsheetId, range: `${table}!A${values.length + 1}:Z` });
  }
  cache.set(table, { at: Date.now(), rows });
}

export async function readTable<T extends Row>(table: Table, fresh = false): Promise<T[]> {
  const hit = cache.get(table);
  if (!fresh && hit && Date.now() - hit.at < TTL && useSheets) return structuredClone(hit.rows) as T[];
  let rows: Row[];
  if (!useSheets) {
    try {
      rows = JSON.parse(await fs.readFile(file(table), "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      rows = seed[table] as Row[];
    }
  } else {
    await ensureTab(table);
    const res = await api().spreadsheets.values.get({ spreadsheetId, range: `${table}!B2:B` });
    rows = (res.data.values ?? []).filter((r) => r[0]).map((r) => JSON.parse(r[0] as string));
    cache.set(table, { at: Date.now(), rows });
  }
  return structuredClone(rows) as T[];
}

/** Đọc mới nhất → sửa → ghi lại */
export function mutate<T extends Row>(table: Table, fn: (rows: T[]) => T[]) {
  return locked(async () => {
    const rows = fn(await readTable<T>(table, true));
    await write(table, rows);
    return rows;
  });
}

/** Thêm một dòng. values.append an toàn kể cả khi nhiều máy chủ cùng ghi. */
export function insert<T extends Row>(table: Table, row: T) {
  return locked(async () => {
    if (!useSheets) return write(table, [...(await readTable<T>(table, true)), row]);
    await ensureTab(table);
    await api().spreadsheets.values.append({
      spreadsheetId, range: `${table}!A1`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS",
      requestBody: { values: [toCells(table, row)] },
    });
    cache.delete(table);
  });
}

/** Sửa đúng một dòng theo id, không đụng tới các dòng khác */
export function patch<T extends Row>(table: Table, id: string, fn: (row: T) => T) {
  return locked(async () => {
    if (!useSheets) {
      const rows = await readTable<T>(table, true);
      return write(table, rows.map((r) => (r.id === id ? fn(r) : r)));
    }
    await ensureTab(table);
    const res = await api().spreadsheets.values.get({ spreadsheetId, range: `${table}!A:B` });
    const all = res.data.values ?? [];
    const i = all.findIndex((r, k) => k > 0 && r[0] === id);
    if (i < 0) return;
    const next = fn(JSON.parse(all[i][1] as string) as T);
    await api().spreadsheets.values.update({
      spreadsheetId, range: `${table}!A${i + 1}`, valueInputOption: "RAW",
      requestBody: { values: [toCells(table, next)] },
    });
    cache.delete(table);
  });
}
