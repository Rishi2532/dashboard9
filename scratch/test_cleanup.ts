import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function check() {
  const db = await getDB();
  const res = await db.execute(sql`
    SELECT cd.scheme_id, cd.village_name, cd.esr_name 
    FROM chlorine_data cd
    WHERE NOT EXISTS (
      SELECT 1 FROM communication_status cs
      WHERE (
        (cs.scheme_id = cd.scheme_id AND cs.village_name = cd.village_name AND cs.esr_name = cd.esr_name)
        OR (LOWER(TRIM(cs.region)) = LOWER(TRIM(cd.region)) AND LOWER(TRIM(cs.village_name)) = LOWER(TRIM(cd.village_name)) AND LOWER(TRIM(cs.esr_name)) = LOWER(TRIM(cd.esr_name)))
      )
      AND cs.chlorine_connected = 'Connected'
    )
  `);
  console.log(`Unconnected chlorine_data rows in db: ${res.rows.length}`);
  console.log(res.rows);
  process.exit(0);
}

check().catch(e => { console.error(e); process.exit(1); });
