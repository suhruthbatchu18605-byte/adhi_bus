async function testSearch() {
  const routes = [
    { s: 'Chennai', d: 'Bangalore', date: '2026-12-01' },
    { s: 'Chennai', d: 'Bangalore', date: '2026-12-02' },
    { s: 'Chennai', d: 'Bangalore', date: '2026-12-05' },
    { s: 'Chennai', d: 'Hyderabad', date: '2026-12-01' },
    { s: 'Bangalore', d: 'Coimbatore', date: '2026-12-01' },
    { s: 'Bengaluru', d: 'Coimbatore', date: '2026-12-01' },
    { s: 'Bengaluru', d: 'Bangalore', date: '2026-12-01' },
    { s: 'Hyderabad', d: 'Vijayawada', date: '2026-12-01' },
    { s: 'chennai ', d: '  bangalore  ', date: '2026-12-01' },
    { s: 'Coimbatore', d: 'Bangalore', date: '2026-12-01' },
  ];

  for (const r of routes) {
    const url = `http://127.0.0.1:5000/api/buses/search?source=${encodeURIComponent(r.s)}&destination=${encodeURIComponent(r.d)}&date=${r.date}`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) {
        console.log(`[PASS] ${r.s} -> ${r.d} (${r.date}): Found ${data.length} buses: ${data.map(b => b.bus_name).join(', ')}`);
      } else {
        console.log(`[INFO] ${r.s} -> ${r.d} (${r.date}): Response =`, data);
      }
    } catch (e) {
      console.error(`[FAIL] ${r.s} -> ${r.d}: ${e.message}`);
    }
  }
}

testSearch();
