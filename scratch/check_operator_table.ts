import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    const db = await getDB();
    const rows: any = await db.execute(sql`SELECT id, scheme_id, scheme_name, village_name, reservoir_name, operator_name, operator_number, ee_name, ee_email, ee_number FROM scheme_operator_details`);
    console.log('Total operators count:', (rows.rows || rows).length);
    console.log('All operators:', rows.rows || rows);
    
    // Also check schemes with alerts
    const activeSchemes: any = await db.execute(sql`
      SELECT DISTINCT scheme_id, scheme_name, region FROM scheme_status LIMIT 10
    `);
    console.log('Active schemes sample:', activeSchemes.rows || activeSchemes);
  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
}

main();
