import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function checkCols() {
  const db = await getDB();
  const cols: any = await db.execute(sql`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'water_scheme_data'
  `);
  console.log("water_scheme_data columns:", cols.rows?.map((c: any) => c.column_name));
  process.exit(0);
}

checkCols();
