/**
 * Stress and Consistency Test Suite for ABHI BUS Search API
 */
const BASE_URL = "http://127.0.0.1:5000";

async function runTest() {
  console.log("=== STARTING ABHI BUS SEARCH CONSISTENCY SUITE ===");

  const testCases = [
    // Requirement 9: Core routes
    { source: "Chennai", destination: "Bangalore", date: "2026-12-01", expectedCount: 4, name: "Chennai -> Bangalore (Dec 1)" },
    { source: "Chennai", destination: "Bangalore", date: "2026-12-02", expectedCount: 4, name: "Chennai -> Bangalore (Dec 2)" },
    { source: "Chennai", destination: "Bangalore", date: "2026-12-05", expectedCount: 4, name: "Chennai -> Bangalore (Dec 5)" },
    { source: "Chennai", destination: "Hyderabad", date: "2026-12-01", expectedCount: 3, name: "Chennai -> Hyderabad (Dec 1)" },
    { source: "Chennai", destination: "Hyderabad", date: "2026-12-03", expectedCount: 3, name: "Chennai -> Hyderabad (Dec 3)" },
    { source: "Bangalore", destination: "Coimbatore", date: "2026-12-01", expectedCount: 1, name: "Bangalore -> Coimbatore (Dec 1)" },
    { source: "Bangalore", destination: "Coimbatore", date: "2026-12-04", expectedCount: 1, name: "Bangalore -> Coimbatore (Dec 4)" },
    { source: "Hyderabad", destination: "Vijayawada", date: "2026-12-01", expectedCount: 4, name: "Hyderabad -> Vijayawada (Dec 1)" },
    { source: "Bangalore", destination: "Hyderabad", date: "2026-12-01", expectedCount: 3, name: "Bangalore -> Hyderabad (Dec 1)" },

    // Aliases and Whitespace
    { source: "Bengaluru", destination: "Coimbatore", date: "2026-12-01", expectedCount: 1, name: "Bengaluru (alias) -> Coimbatore" },
    { source: "  chennai  ", destination: " bangalore ", date: "2026-12-01", expectedCount: 4, name: "Whitespace trimmed: chennai -> bangalore" }
  ];

  let passCount = 0;
  let failCount = 0;

  console.log("\n--- Phase 1: Sequential Route & Date Consistency ---");
  for (const tc of testCases) {
    const url = `${BASE_URL}/api/buses/search?source=${encodeURIComponent(tc.source)}&destination=${encodeURIComponent(tc.destination)}&date=${encodeURIComponent(tc.date)}`;
    try {
      const start = Date.now();
      const res = await fetch(url, { headers: { "Cache-Control": "no-cache" } });
      const duration = Date.now() - start;
      const data = await res.json();

      if (res.status === 200 && Array.isArray(data) && data.length === tc.expectedCount) {
        console.log(`[PASS] (${duration}ms) ${tc.name}: Found ${data.length} buses [${data.map(b => b.bus_name).join(", ")}]`);
        passCount++;
      } else {
        console.error(`[FAIL] ${tc.name}: Status=${res.status}, Length=${Array.isArray(data) ? data.length : "Not array"} (Expected ${tc.expectedCount})`);
        failCount++;
      }
    } catch (err) {
      console.error(`[FAIL] ${tc.name}: Network/Fetch error: ${err.message}`);
      failCount++;
    }
  }

  console.log("\n--- Phase 2: Rapid Concurrent Burst Search (Testing Race Conditions & Pool Stability) ---");
  const concurrentPromises = [];
  const burstCount = 15;
  for (let i = 0; i < burstCount; i++) {
    const date = `2026-12-0${(i % 5) + 1}`;
    const url = `${BASE_URL}/api/buses/search?source=Chennai&destination=Bangalore&date=${date}`;
    concurrentPromises.push(
      fetch(url)
        .then(async (r) => {
          const json = await r.json();
          return { status: r.status, count: Array.isArray(json) ? json.length : 0 };
        })
        .catch((err) => ({ status: 500, error: err.message }))
    );
  }

  const burstResults = await Promise.all(concurrentPromises);
  const allSuccessful = burstResults.every((r) => r.status === 200 && r.count === 4);

  if (allSuccessful) {
    console.log(`[PASS] All ${burstCount} concurrent rapid burst searches succeeded with exactly 4 buses each!`);
    passCount += burstCount;
  } else {
    console.error(`[FAIL] Some concurrent burst searches failed:`, burstResults);
    failCount += burstCount;
  }

  console.log("\n--- Phase 3: Route Points Verification ---");
  const pointsRes = await fetch(`${BASE_URL}/api/routes/points?source=Chennai&destination=Bangalore`);
  const pointsData = await pointsRes.json();
  if (pointsData.boarding_points && pointsData.boarding_points.length > 0 && pointsData.dropping_points && pointsData.dropping_points.length > 0) {
    console.log(`[PASS] Route points: ${pointsData.boarding_points.length} Chennai boarding points, ${pointsData.dropping_points.length} Bangalore dropping points`);
    passCount++;
  } else {
    console.error("[FAIL] Route points missing");
    failCount++;
  }

  console.log("\n=== TEST SUMMARY ===");
  console.log(`Total Passes: ${passCount}`);
  console.log(`Total Failures: ${failCount}`);

  if (failCount > 0) {
    process.exit(1);
  }
}

runTest();
