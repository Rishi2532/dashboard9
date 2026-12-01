import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function fix() {
  try {
    const maxRes = await pool.query('SELECT MAX(id) as max_id FROM email_alert_logs;');
    console.log("Current max(id) in email_alert_logs:", maxRes.rows[0].max_id);

    const seqRes = await pool.query("SELECT pg_get_serial_sequence('email_alert_logs', 'id') as seq;");
    const seqName = seqRes.rows[0].seq;
    console.log("Sequence name:", seqName);

    if (seqName) {
      const seqVal = await pool.query(`SELECT last_value, is_called FROM ${seqName};`);
      console.log("Current sequence state:", seqVal.rows[0]);

      // Reset sequence to COALESCE(MAX(id), 0) + 1
      const updateSeq = await pool.query(`
        SELECT setval('${seqName}', COALESCE((SELECT MAX(id) FROM email_alert_logs), 0) + 1, false);
      `);
      console.log("Updated sequence setval result:", updateSeq.rows[0]);

      const newSeqVal = await pool.query(`SELECT last_value, is_called FROM ${seqName};`);
      console.log("New sequence state:", newSeqVal.rows[0]);
    }

    // Also check email_acknowledgements sequence just in case!
    const ackSeqRes = await pool.query("SELECT pg_get_serial_sequence('email_acknowledgements', 'id') as seq;");
    const ackSeqName = ackSeqRes.rows[0].seq;
    console.log("\nemail_acknowledgements sequence name:", ackSeqName);
    if (ackSeqName) {
      const ackMax = await pool.query('SELECT MAX(id) as max_id FROM email_acknowledgements;');
      console.log("Current max(id) in email_acknowledgements:", ackMax.rows[0].max_id);
      const ackVal = await pool.query(`SELECT last_value, is_called FROM ${ackSeqName};`);
      console.log("Current sequence state:", ackVal.rows[0]);

      const updateAckSeq = await pool.query(`
        SELECT setval('${ackSeqName}', COALESCE((SELECT MAX(id) FROM email_acknowledgements), 0) + 1, false);
      `);
      console.log("Updated email_acknowledgements setval:", updateAckSeq.rows[0]);
    }

    // Also check email_delivery_failures sequence
    const failSeqRes = await pool.query("SELECT pg_get_serial_sequence('email_delivery_failures', 'id') as seq;");
    const failSeqName = failSeqRes.rows[0].seq;
    console.log("\nemail_delivery_failures sequence name:", failSeqName);
    if (failSeqName) {
      const updateFailSeq = await pool.query(`
        SELECT setval('${failSeqName}', COALESCE((SELECT MAX(id) FROM email_delivery_failures), 0) + 1, false);
      `);
      console.log("Updated email_delivery_failures setval:", updateFailSeq.rows[0]);
    }

  } catch (err) {
    console.error("Error fixing sequence:", err);
  } finally {
    await pool.end();
  }
}

fix();
