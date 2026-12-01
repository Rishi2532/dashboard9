import { runDailyAlertTrackerEscalation, getAlertTrackerMetrics } from "../server/services/alert-tracker-service";

async function testTomorrowEscalation() {
  try {
    console.log("Simulating tomorrow (2026-10-25) escalation with 1-day gap...");
    const res = await runDailyAlertTrackerEscalation({ targetDate: "2026-10-25", dryRun: true });
    console.log(`Date: ${res.date}`);
    console.log(`Operator SMS Sent: ${res.operatorAlertsSent}`);
    console.log(`EE Escalations Sent: ${res.eeEscalationsSent}`);
    console.log("EE Escalation sample details:", res.details.filter(d => d.includes("[EE")).slice(0, 5));

    const metrics = await getAlertTrackerMetrics({ date: "2026-10-25" });
    console.log("\nMetrics for 2026-10-25:");
    console.log(`LPCD: Reported=${metrics.lpcd.reported}, Resolved=${metrics.lpcd.resolved}, EscalatedEE=${metrics.lpcd.unresolvedEE}, UnresolvedTillDate=${metrics.lpcd.unresolvedTillDate}`);
    console.log(`Pressure: Reported=${metrics.pressure.reported}, Resolved=${metrics.pressure.resolved}, EscalatedEE=${metrics.pressure.unresolvedEE}, UnresolvedTillDate=${metrics.pressure.unresolvedTillDate}`);
    console.log(`Chlorine: Reported=${metrics.chlorine.reported}, Resolved=${metrics.chlorine.resolved}, EscalatedEE=${metrics.chlorine.unresolvedEE}, UnresolvedTillDate=${metrics.chlorine.unresolvedTillDate}`);
  } catch (err) {
    console.error("Test error:", err);
  }
  process.exit(0);
}

testTomorrowEscalation();
