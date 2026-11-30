const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const jwt = require(path.join(__dirname, '../backend/node_modules/jsonwebtoken'));

console.log("JWT_SECRET in .env:", process.env.JWT_SECRET ? `[Set: length ${process.env.JWT_SECRET.length}]` : "UNDEFINED");

// Test 1: Valid token
const validToken = jwt.sign({ user_id: 1 }, process.env.JWT_SECRET, { expiresIn: "1d" });
try {
  const decoded = jwt.verify(validToken, process.env.JWT_SECRET);
  console.log("Valid token decoded successfully:", decoded);
} catch (e) {
  console.log("Valid token failed:", e.message);
}

// Test 2: Expired token
const expiredToken = jwt.sign({ user_id: 1 }, process.env.JWT_SECRET, { expiresIn: "-1s" });
try {
  jwt.verify(expiredToken, process.env.JWT_SECRET);
} catch (e) {
  console.log("Expired token error:", e.name, "-", e.message);
}

// Test 3: Malformed / demo token
try {
  jwt.verify("demo_google_jwt_token_1732987654321", process.env.JWT_SECRET);
} catch (e) {
  console.log("Malformed token error:", e.name, "-", e.message);
}

// Test 4: Token signed with different secret
try {
  const diffSecretToken = jwt.sign({ user_id: 1 }, "different_secret", { expiresIn: "1d" });
  jwt.verify(diffSecretToken, process.env.JWT_SECRET);
} catch (e) {
  console.log("Different secret token error:", e.name, "-", e.message);
}
