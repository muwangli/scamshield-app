import { promises as fs } from "fs";
import path from "path";
import { SEED_DB } from "./seed";
import type { Database } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

async function ensureDb(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(SEED_DB, null, 2), "utf8");
  }
}

export async function readDb(): Promise<Database> {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  const db = JSON.parse(raw) as Database;

  // Keep built-in simulation templates current when seed content is upgraded.
  let changed = false;
  const byId = new Map(SEED_DB.templates.map((t) => [t.id, t]));
  db.templates = db.templates.map((t) => {
    const seed = byId.get(t.id);
    if (!seed) return t;
    const next = { ...seed, editable: t.editable };
    if (
      t.title !== next.title ||
      t.body !== next.body ||
      t.subject !== next.subject ||
      t.description !== next.description
    ) {
      changed = true;
      return next;
    }
    return t;
  });
  for (const seed of SEED_DB.templates) {
    if (!db.templates.some((t) => t.id === seed.id)) {
      db.templates.push(seed);
      changed = true;
    }
  }
  if (changed) await writeDb(db);

  return db;
}

export async function writeDb(db: Database): Promise<void> {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export async function updateDb(
  mutator: (db: Database) => void | Promise<void>,
): Promise<Database> {
  const db = await readDb();
  await mutator(db);
  await writeDb(db);
  return db;
}
