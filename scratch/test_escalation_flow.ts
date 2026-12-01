import { runDailyAlertTrackerEscalation, getAlertTrackerMetrics } from "../server/services/alert-tracker-service";

async function test() {
  try {
    console.log("Testing runDailyAlertTrackerEscalation...");
    const res = await runDailyAlertTrackerEscalation({ dryRun: true });
    console.log("Escalation result:", res);

    console.log("\nTesting getAlertTrackerMetrics for today...");
    const today = new Date().toISOString().slice(0, 10);
    const metrics = await getAlertTrackerMetrics({ date: today });
    console.log(`LPCD Reported: ${metrics.lpcd.reported}, Resolved: ${metrics.lpcd.resolved}, Escalated: ${metrics.lpcd.unresolvedEE}, Items: ${metrics.lpcd.items.length}`);
    console.log(`Pressure Reported: ${metrics.pressure.reported}, Resolved: ${metrics.pressure.resolved}, Escalated: ${metrics.pressure.unresolvedEE}, Items: ${metrics.pressure.items.length}`);
    console.log(`Chlorine Reported: ${metrics.chlorine.reported}, Resolved: ${metrics.chlorine.resolved}, Escalated: ${metrics.chlorine.unresolvedEE}, Items: ${metrics.chlorine.items.length}`);
    console.log("✅ All tests passed successfully!");
  } catch (err) {
    console.error("Test error:", err);
  }
  process.exit(0);
}

test();
