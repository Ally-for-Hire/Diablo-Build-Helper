import pg from "pg";

const { Pool } = pg;

export const databaseUrl =
  process.env.DATABASE_URL ?? "postgres://diablo:diablo@127.0.0.1:5432/diablo_build_helper";

export const pool = new Pool({
  connectionString: databaseUrl,
});
