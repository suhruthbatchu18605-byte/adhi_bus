const http = require('http');

function testBackendApi(source, destination) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:5000/api/routes/points?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  const testCases = [
    {
      source: "Chennai",
      dest: "Bangalore",
      expectedBoardingStops: ["Koyambedu", "CMBT"],
      expectedDroppingStops: ["Majestic", "Electronic City"],
      forbiddenBoardingStops: ["Miyapur", "Gachibowli", "Benz Circle"],
      forbiddenDroppingStops: ["Benz Circle", "Varadhi Junction", "Miyapur"]
    },
    {
      source: "Bangalore",
      dest: "Chennai",
      expectedBoardingStops: ["Majestic", "Electronic City"],
      expectedDroppingStops: ["Koyambedu", "CMBT"],
      forbiddenBoardingStops: ["Koyambedu", "Benz Circle", "Miyapur"],
      forbiddenDroppingStops: ["Majestic", "Benz Circle", "Miyapur"]
    },
    {
      source: "Hyderabad",
      dest: "Vijayawada",
      expectedBoardingStops: ["Miyapur", "Gachibowli"],
      expectedDroppingStops: ["Benz Circle", "Varadhi Junction"],
      forbiddenBoardingStops: ["Koyambedu", "Majestic"],
      forbiddenDroppingStops: ["Koyambedu", "Majestic"]
    },
    {
      source: "Vijayawada",
      dest: "Hyderabad",
      expectedBoardingStops: ["Benz Circle", "Varadhi Junction"],
      expectedDroppingStops: ["LB Nagar", "Miyapur"],
      forbiddenBoardingStops: ["Koyambedu", "Majestic", "Miyapur"],
      forbiddenDroppingStops: ["Koyambedu", "Majestic", "Benz Circle"]
    }
  ];

  for (const tc of testCases) {
    console.log(`\nTesting ${tc.source} -> ${tc.dest}:`);
    const pts = await testBackendApi(tc.source, tc.dest);
    const bNames = pts.boarding_points.map(p => p.name);
    const dNames = pts.dropping_points.map(p => p.name);

    console.log(`  Boarding (${tc.source}): ${bNames.slice(0, 4).join(", ")}... (${bNames.length} stops)`);
    console.log(`  Dropping (${tc.dest}): ${dNames.slice(0, 4).join(", ")}... (${dNames.length} stops)`);

    for (const exp of tc.expectedBoardingStops) {
      if (!bNames.some(n => n.includes(exp))) {
        throw new Error(`Expected boarding stop ${exp} missing in ${tc.source}`);
      }
    }
    for (const exp of tc.expectedDroppingStops) {
      if (!dNames.some(n => n.includes(exp))) {
        throw new Error(`Expected dropping stop ${exp} missing in ${tc.dest}`);
      }
    }
    for (const forb of tc.forbiddenBoardingStops) {
      if (bNames.some(n => n.includes(forb))) {
        throw new Error(`Forbidden stop ${forb} found in ${tc.source} boarding points!`);
      }
    }
    for (const forb of tc.forbiddenDroppingStops) {
      if (dNames.some(n => n.includes(forb))) {
        throw new Error(`Forbidden stop ${forb} found in ${tc.dest} dropping points!`);
      }
    }
    console.log(`  ✓ Passed all route isolation tests.`);
  }

  console.log("\nALL ROUTE ISOLATION TESTS PASSED 100%!");
}

run().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
