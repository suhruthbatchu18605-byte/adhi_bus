const pool = require("./db");

async function testSingleQuery() {
  const start = Date.now();
  const searchSrc = "Chennai";
  const searchDest = "Bangalore";
  const journeyDate = "2026-12-01";

  const res = await pool.query(
    `SELECT 
        routes.route_id,
        routes.source,
        routes.destination,
        routes.departure_time,
        routes.arrival_time,
        routes.fare,
        routes.bus_id,
        buses.bus_name,
        buses.bus_type,
        buses.bus_number,
        buses.total_seats,
        COALESCE(booked.booked_count, 0)::int AS booked_seats
     FROM routes
     JOIN buses ON routes.bus_id = buses.bus_id
     LEFT JOIN (
         SELECT bs.route_id, COUNT(DISTINCT bs.seat_number) AS booked_count
         FROM booking_seats bs
         JOIN bookings b ON bs.booking_id = b.booking_id
         WHERE b.status = 'Confirmed'
           AND (b.journey_date = $3::date OR b.journey_date IS NULL)
         GROUP BY bs.route_id
     ) booked ON routes.route_id = booked.route_id
     WHERE LOWER(TRIM(routes.source)) = LOWER(TRIM($1))
       AND LOWER(TRIM(routes.destination)) = LOWER(TRIM($2))
     ORDER BY routes.departure_time ASC`,
    [searchSrc, searchDest, journeyDate]
  );

  const duration = Date.now() - start;
  console.log(`Query completed in ${duration}ms. Rows returned: ${res.rows.length}`);
  console.table(res.rows.map(r => ({
    id: r.route_id,
    bus: r.bus_name,
    type: r.bus_type,
    fare: Number(r.fare),
    total: r.total_seats,
    booked: r.booked_seats,
    available: Math.max(0, (r.total_seats || 40) - r.booked_seats)
  })));
  await pool.end();
}

testSingleQuery().catch(console.error);
