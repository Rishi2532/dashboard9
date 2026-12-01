import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function main() {
  const db = await getDB();
  const res = await db.execute(sql`
    SELECT conname, contype, pg_get_constraintdef(c.oid)
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'water_scheme_data'
  `);
  console.log('Constraints on water_scheme_data:', res.rows);

  const idxRes = await db.execute(sql`
    SELECT indexname, indexdef
    FROM pg_indexes
    WHERE tablename = 'water_scheme_data'
  `);
  console.log('Indexes on water_scheme_data:', idxRes.rows);

  const histRes = await db.execute(sql`
    SELECT conname, contype, pg_get_constraintdef(c.oid)
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'water_scheme_data_history'
  `);
  console.log('Constraints on water_scheme_data_history:', histRes.rows);

  process.exit(0);
}
main().catch(console.error);
