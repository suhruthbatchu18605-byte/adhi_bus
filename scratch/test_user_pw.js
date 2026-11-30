const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));
const bcrypt = require(path.join(__dirname, '../backend/node_modules/bcryptjs'));

async function testUsers() {
  const res = await pool.query("SELECT user_id, email, password FROM users WHERE email IN ('pavansaimajeti@gmail.com', 'suhruth07777@gmail.com')");
  for (const u of res.rows) {
    const match1 = await bcrypt.compare('password123', u.password);
    const match2 = await bcrypt.compare('suhruth@2007', u.password);
    console.log(u.email, 'password123 match?', match1, 'suhruth@2007 match?', match2);
  }
  await pool.end();
}
testUsers().catch(console.error);
