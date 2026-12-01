import { getDB } from "../server/db";
import { sql } from "drizzle-orm";

async function createTable() {
  try {
    console.log("Connecting to database...");
    const db = await getDB();

    console.log("Creating table `scheme_operator_details`...");
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS scheme_operator_details (
        id SERIAL PRIMARY KEY,
        region VARCHAR(100),
        circle VARCHAR(100),
        division VARCHAR(100),
        sub_division VARCHAR(100),
        block VARCHAR(100),
        scheme_id VARCHAR(100),
        scheme_name VARCHAR(255),
        village_name VARCHAR(255),
        reservoir_name VARCHAR(255),
        operator_name VARCHAR(255),
        operator_email VARCHAR(255),
        operator_number VARCHAR(50),
        ee_name VARCHAR(255),
        ee_email VARCHAR(255),
        ee_number VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Creating indexes for fast lookups...");
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_scheme_operator_details_scheme_id ON scheme_operator_details (scheme_id);
      CREATE INDEX IF NOT EXISTS idx_scheme_operator_details_region ON scheme_operator_details (region);
      CREATE INDEX IF NOT EXISTS idx_scheme_operator_details_village ON scheme_operator_details (village_name);
      CREATE INDEX IF NOT EXISTS idx_scheme_operator_details_reservoir ON scheme_operator_details (reservoir_name);
    `);

    console.log("✅ Successfully created `scheme_operator_details` table and indexes!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating table:", error);
    process.exit(1);
  }
}

createTable();
