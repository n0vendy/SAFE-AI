import { neon } from "@neondatabase/serverless";

export type Sql = ReturnType<typeof neon>;

/** Returns a query function, or null if DATABASE_URL isn't configured. */
export function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;
  return url ? neon(url) : null;
}