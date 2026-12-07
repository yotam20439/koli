import "server-only";

type Row = Record<string, any>;
type QueryFn = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  business_name TEXT NOT NULL DEFAULT '',
  code_hash TEXT NOT NULL,
  monthly_quota INT NOT NULL DEFAULT 60,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS profiles (
  client_id INT PRIMARY KEY REFERENCES clients(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  voice TEXT NOT NULL,
  business TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS generations (
  id SERIAL PRIMARY KEY,
  client_id INT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  input JSONB NOT NULL,
  output TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS generations_client_month ON generations (client_id, created_at);
CREATE TABLE IF NOT EXISTS questionnaire_drafts (
  client_id INT PRIMARY KEY REFERENCES clients(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS meta_connections (
  client_id INT PRIMARY KEY REFERENCES clients(id) ON DELETE CASCADE,
  user_token TEXT NOT NULL,
  page_id TEXT,
  page_name TEXT,
  page_token TEXT,
  ig_user_id TEXT,
  ig_username TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS drafts (
  id SERIAL PRIMARY KEY,
  client_id INT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'writer',
  status TEXT NOT NULL DEFAULT 'draft',
  fb_post_id TEXT,
  scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS drafts_client ON drafts (client_id, created_at);
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  business TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

let ready: Promise<QueryFn> | null = null;

async function connect(): Promise<QueryFn> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  let run: QueryFn;
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const g = globalThis as any;
    g.__pglite ??= new PGlite(url.slice("pglite:".length) || undefined);
    const pg = g.__pglite;
    run = async (text, params = []) => (await pg.query(text, params)).rows as Row[];
    await pg.exec(SCHEMA);
  } else {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    run = async (text, params = []) => (await sql.query(text, params)) as Row[];
    for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) {
      await run(stmt);
    }
  }
  return run;
}

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  ready ??= connect().catch((e) => {
    ready = null;
    throw e;
  });
  const run = await ready;
  return (await run(text, params)) as T[];
}

export type Client = {
  id: number;
  email: string;
  name: string;
  business_name: string;
  monthly_quota: number;
  active: boolean;
};

export type Profile = {
  client_id: number;
  answers: Record<string, string>;
  voice: string;
  business: string;
};

export async function getClient(id: number) {
  const rows = await query<Client>(
    "SELECT id, email, name, business_name, monthly_quota, active FROM clients WHERE id = $1",
    [id],
  );
  return rows[0] ?? null;
}

export async function getProfile(clientId: number) {
  const rows = await query<Profile>("SELECT * FROM profiles WHERE client_id = $1", [clientId]);
  return rows[0] ?? null;
}

export async function usedThisMonth(clientId: number) {
  const rows = await query<{ n: string | number }>(
    "SELECT COUNT(*) AS n FROM generations WHERE client_id = $1 AND created_at >= date_trunc('month', NOW())",
    [clientId],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function logGeneration(clientId: number, kind: string, input: unknown, output: string) {
  await query(
    "INSERT INTO generations (client_id, kind, input, output) VALUES ($1, $2, $3, $4)",
    [clientId, kind, JSON.stringify(input), output],
  );
}
