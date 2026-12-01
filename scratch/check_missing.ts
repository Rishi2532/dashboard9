import { getDB } from '../server/db';
import { sql } from 'drizzle-orm';

async function main() {
  const db = await getDB();
  const cdRes = await db.execute(sql`SELECT region, circle, division, sub_division, block, scheme_id, scheme_name, village_name, esr_name FROM chlorine_data`);
  const csRes = await db.execute(sql`SELECT region, circle, division, sub_division, block, scheme_id, scheme_name, village_name, esr_name, chlorine_connected FROM communication_status`);
  
  const commConnectedSet = new Set<string>();
  csRes.rows.forEach((comm: any) => {
    if (comm.chlorine_connected === 'Connected') {
      const key7 = `${comm.region}|${comm.circle}|${comm.division}|${comm.sub_division}|${comm.block}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim();
      commConnectedSet.add(key7);
      if (comm.scheme_id && comm.esr_name) {
        commConnectedSet.add(`${comm.scheme_id}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim());
      }
    }
  });

  const missing: any[] = [];
  cdRes.rows.forEach((item: any) => {
    const key7 = `${item.region}|${item.circle}|${item.division}|${item.sub_division}|${item.block}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    const keyEsr = `${item.scheme_id}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    if (!commConnectedSet.has(key7) && !commConnectedSet.has(keyEsr)) {
      missing.push(item);
    }
  });

  console.log('Total cd:', cdRes.rows.length);
  console.log('Missing count:', missing.length);
  console.log('Missing items:', JSON.stringify(missing, null, 2));

  for (const m of missing) {
    const foundInCS = csRes.rows.filter((c: any) => 
      (c.village_name && m.village_name && c.village_name.toLowerCase().trim() === m.village_name.toLowerCase().trim()) ||
      (c.esr_name && m.esr_name && c.esr_name.toLowerCase().trim() === m.esr_name.toLowerCase().trim())
    );
    console.log('Found in CS for missing item (village: ' + m.village_name + ', esr: ' + m.esr_name + ', scheme_id: ' + m.scheme_id + '):');
    console.log(JSON.stringify(foundInCS, null, 2));
  }

  process.exit(0);
}
main().catch(console.error);
