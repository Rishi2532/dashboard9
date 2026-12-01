import { getTrackerIstTimeParts, getAlertTrackerCronStatus } from "../server/services/alert-tracker-service";

async function main() {
  console.log("Testing IST time parts...");
  const ist = getTrackerIstTimeParts();
  console.log("IST Time parts:", ist);

  console.log("\nTesting getAlertTrackerCronStatus...");
  const status = await getAlertTrackerCronStatus();
  console.log("Alert Tracker Cron Status:", status);

  process.exit(0);
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
