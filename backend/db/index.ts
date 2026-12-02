import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diset (lihat .env.example)");

// Simpan koneksi di globalThis supaya hot-reload saat `npm run dev` tidak membuka koneksi baru terus.
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

// prepare: false supaya aman dipakai dengan connection pooler (Neon/Supabase) di Vercel
const client = globalForDb.pgClient ?? postgres(process.env.DATABASE_URL, { prepare: false, max: 5 });
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export type DB = typeof db;
