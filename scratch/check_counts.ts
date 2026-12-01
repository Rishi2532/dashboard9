import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function main() {
  const db = await getDB();
  const r1 = await db.execute(sql`SELECT COUNT(*) FROM chlorine_data`);
  console.log('Total in chlorine_data:', r1.rows[0]);

  const r2 = await db.execute(sql`SELECT COUNT(*) FROM communication_status WHERE chlorine_connected = 'Connected'`);
  console.log('Connected in communication_status:', r2.rows[0]);

  const r3 = await db.execute(sql`
    SELECT COUNT(*) 
    FROM chlorine_data cd 
    JOIN communication_status cs 
      ON (cd.scheme_id = cs.scheme_id AND cd.village_name = cs.village_name AND cd.esr_name = cs.esr_name)
    WHERE cs.chlorine_connected = 'Connected'
  `);
  console.log('chlorine_data JOIN communication_status Connected:', r3.rows[0]);

  const r4 = await db.execute(sql`
    SELECT cd.scheme_id, cd.village_name, cd.esr_name, cs.chlorine_connected
    FROM chlorine_data cd 
    LEFT JOIN communication_status cs 
      ON (cd.scheme_id = cs.scheme_id AND cd.village_name = cs.village_name AND cd.esr_name = cs.esr_name)
    WHERE cs.chlorine_connected IS NULL OR cs.chlorine_connected != 'Connected'
  `);
  console.log('Non-connected rows in chlorine_data:', r4.rows);

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
