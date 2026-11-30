const http = require('http');

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:5000${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function testSuite() {
  console.log("=== COMPREHENSIVE BACKEND & DATE TEST SUITE ===");

  const routes = [
    { src: "Chennai", dest: "Bangalore" },
    { src: "Bangalore", dest: "Chennai" },
    { src: "Chennai", dest: "Hyderabad" },
    { src: "Hyderabad", dest: "Vijayawada" },
    { src: "Bangalore", dest: "Hyderabad" }
  ];

  const dates = [
    "2026-11-30", // Today
    "2026-12-01", // Tomorrow
    "2026-12-05"  // Future Date
  ];

  for (const r of routes) {
    for (const d of dates) {
      const res = await get(`/api/buses/search?source=${encodeURIComponent(r.src)}&destination=${encodeURIComponent(r.dest)}&date=${d}`);
      if (res.status !== 200 || !Array.isArray(res.body)) {
        throw new Error(`Failed search for ${r.src} -> ${r.dest} on ${d}: Status ${res.status}`);
      }
      console.log(`✓ ${r.src} -> ${r.dest} (${d}): Found ${res.body.length} buses.`);
      if (res.body.length === 0) {
        throw new Error(`Expected buses for ${r.src} -> ${r.dest} but got 0!`);
      }
      for (const bus of res.body) {
        if (!bus.bus_name || !bus.departure_time || !bus.fare || bus.available_seats === undefined) {
          throw new Error(`Bus record missing fields: ${JSON.stringify(bus)}`);
        }
      }
    }
  }

  // Non-existent route
  const nonExistent = await get(`/api/buses/search?source=Delhi&destination=Mumbai&date=2026-12-01`);
  console.log(`✓ Non-existent route returns ${nonExistent.body.length} buses (empty array).`);
  if (nonExistent.body.length !== 0) {
    throw new Error("Expected 0 buses for non-existent route!");
  }

  // Seats with date
  const seatsRes = await get(`/routes/7/seats?date=2026-12-01`);
  console.log(`✓ Route 7 seats for 2026-12-01: Status ${seatsRes.status}, booked count: ${seatsRes.body.booked_seats?.length}`);

  console.log("\nALL BACKEND BUS SEARCH & JOURNEY DATE TESTS PASSED 100%!");
}

testSuite().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
