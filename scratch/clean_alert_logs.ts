import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    const db = await getDB();
    console.log("Cleaning alert_tracker_logs to only retain schemes registered in scheme_operator_details...");
    
    // Delete all records where scheme_id is not in scheme_operator_details
    const delRes: any = await db.execute(sql`
      DELETE FROM alert_tracker_logs
      WHERE scheme_id NOT IN (SELECT DISTINCT scheme_id FROM scheme_operator_details)
    `);
    console.log("Deleted orphan scheme alert logs:", delRes.rowCount || delRes.count || "OK");

    const remainingRes: any = await db.execute(sql`
      SELECT count(*)::int as count, count(distinct scheme_id)::int as schemes, count(distinct recipient_contact)::int as recipients
      FROM alert_tracker_logs
    `);
    console.log("Remaining valid alert logs:", remainingRes.rows?.[0]);
  } catch (err) {
    console.error("Error cleaning logs:", err);
  }
  process.exit(0);
}

main();
