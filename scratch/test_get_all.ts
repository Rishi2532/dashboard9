import { storage } from '../server/storage';

async function main() {
  const all = await storage.getAllChlorineData();
  console.log('getAllChlorineData length:', all.length);
  process.exit(0);
}
main().catch(console.error);
