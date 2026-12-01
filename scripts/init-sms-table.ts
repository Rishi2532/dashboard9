import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initSmsAlertLogsTable() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS sms_alert_logs (
        id SERIAL PRIMARY KEY,
        recipient_mobile VARCHAR(20) NOT NULL,
        recipient_name VARCHAR(255),
        recipient_role VARCHAR(100),
        scheme_id VARCHAR(100),
        scheme_name VARCHAR(255),
        alert_type VARCHAR(50) NOT NULL,
        message_text TEXT NOT NULL,
        dlt_template_id VARCHAR(100),
        gateway_status INTEGER,
        gateway_response TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
        error_message TEXT,
        sent_date DATE NOT NULL DEFAULT CURRENT_DATE,
        sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_sms_alert_logs_date ON sms_alert_logs(sent_date);
      CREATE INDEX IF NOT EXISTS idx_sms_alert_logs_status ON sms_alert_logs(status);
      CREATE INDEX IF NOT EXISTS idx_sms_alert_logs_mobile ON sms_alert_logs(recipient_mobile);
      CREATE INDEX IF NOT EXISTS idx_sms_alert_logs_sent_at ON sms_alert_logs(sent_at DESC);
    `);
    console.log("sms_alert_logs table ensured successfully!");
  } catch (err) {
    console.error("Error creating sms_alert_logs table:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

initSmsAlertLogsTable();
