import { storage } from '../server/storage';
import { getDB } from '../server/db';
import { communicationStatus } from '../shared/schema';

async function main() {
  const db = await getDB();
  const allChlorineData = await storage.getAllChlorineData();
  console.log('allChlorineData length:', allChlorineData.length);

  const communicationStatusData = await db.select().from(communicationStatus);
  console.log('communicationStatusData length:', communicationStatusData.length);

  // Frontend globallyFilteredData logic:
  const commConnectedSet = new Set<string>();
  communicationStatusData.forEach((comm: any) => {
    if (comm.chlorine_connected === "Connected") {
      const key7 = `${comm.region}|${comm.circle}|${comm.division}|${comm.sub_division}|${comm.block}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim();
      commConnectedSet.add(key7);
      if (comm.scheme_id && comm.esr_name) {
        commConnectedSet.add(`${comm.scheme_id}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim());
      }
    }
  });

  const globallyFilteredData = allChlorineData.filter((item: any) => {
    const key7 = `${item.region}|${item.circle}|${item.division}|${item.sub_division}|${item.block}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    const keyEsr = `${item.scheme_id}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    return commConnectedSet.has(key7) || commConnectedSet.has(keyEsr);
  });

  console.log('globallyFilteredData length:', globallyFilteredData.length);

  // Frontend calculateChlorineSensorStatus logic:
  const commStatusMap = new Map<string, any>();
  communicationStatusData.forEach((comm: any) => {
    const key7 = `${comm.region}|${comm.circle}|${comm.division}|${comm.sub_division}|${comm.block}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim();
    commStatusMap.set(key7, comm);
    if (comm.scheme_id && comm.esr_name) {
      commStatusMap.set(`${comm.scheme_id}|${comm.village_name}|${comm.esr_name}`.toLowerCase().trim(), comm);
    }
  });

  const uniqueConnectedESRs = new Set<string>();
  const uniqueOnlineESRs = new Set<string>();
  const uniqueOfflineESRs = new Set<string>();

  const missingFromConnectedCards: any[] = [];

  globallyFilteredData.forEach((item: any) => {
    const key7 = `${item.region}|${item.circle}|${item.division}|${item.sub_division}|${item.block}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    const keyEsr = `${item.scheme_id}|${item.village_name}|${item.esr_name}`.toLowerCase().trim();
    const commStatus = commStatusMap.get(key7) || commStatusMap.get(keyEsr);

    if (commStatus && commStatus.chlorine_connected === "Connected") {
      uniqueConnectedESRs.add(key7);
      if (commStatus.chlorine_status === "Online") {
        uniqueOnlineESRs.add(key7);
      } else if (commStatus.chlorine_status === "Offline") {
        uniqueOfflineESRs.add(key7);
      }
    } else {
      missingFromConnectedCards.push(item);
    }
  });

  console.log('calculateChlorineSensorStatus.connected:', uniqueConnectedESRs.size);
  console.log('calculateChlorineSensorStatus.online:', uniqueOnlineESRs.size);
  console.log('calculateChlorineSensorStatus.offline:', uniqueOfflineESRs.size);
  console.log('missingFromConnectedCards:', missingFromConnectedCards.length);

  // Unique schemes and villages
  const globalUniqueSchemes = new Set<string>();
  globallyFilteredData.forEach((item: any) => {
    const key = (item.scheme_id || item.scheme_name || "").trim().toLowerCase();
    if (key) globalUniqueSchemes.add(key);
  });
  const globalUniqueVillages = new Set<string>();
  globallyFilteredData.forEach((item: any) => {
    const s = (item.scheme_id || "").trim().toLowerCase();
    const v = (item.village_name || "").trim().toLowerCase();
    if (s && v) globalUniqueVillages.add(`${s}|${v}`);
    else if (v) globalUniqueVillages.add(v);
  });

  console.log('globalUniqueSchemes:', globalUniqueSchemes.size);
  console.log('globalUniqueVillages:', globalUniqueVillages.size);

  process.exit(0);
}
main().catch(console.error);
