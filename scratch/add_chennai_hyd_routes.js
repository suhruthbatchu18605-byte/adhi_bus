const pool = require('../backend/db');

async function run() {
  const routesToAdd = [
    { bus_id: 6, source: 'Chennai', destination: 'Hyderabad', departure_time: '20:00:00', fare: 850 },
    { bus_id: 8, source: 'Chennai', destination: 'Hyderabad', departure_time: '21:30:00', fare: 799 },
    { bus_id: 6, source: 'Hyderabad', destination: 'Chennai', departure_time: '19:30:00', fare: 850 },
    { bus_id: 8, source: 'Hyderabad', destination: 'Chennai', departure_time: '21:00:00', fare: 799 }
  ];

  for (const r of routesToAdd) {
    const existing = await pool.query(
      'SELECT route_id FROM routes WHERE bus_id = $1 AND source = $2 AND destination = $3',
      [r.bus_id, r.source, r.destination]
    );
    if (existing.rows.length === 0) {
      await pool.query(
        'INSERT INTO routes (bus_id, source, destination, departure_time, fare) VALUES ($1, $2, $3, $4, $5)',
        [r.bus_id, r.source, r.destination, r.departure_time, r.fare]
      );
      console.log('Added route:', r.source, '->', r.destination, 'bus_id:', r.bus_id);
    } else {
      console.log('Already exists:', r.source, '->', r.destination, 'bus_id:', r.bus_id);
    }
  }
  await pool.end();
  console.log('Enrichment complete!');
}

run().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
