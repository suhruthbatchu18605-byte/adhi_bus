
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to ABHI BUS API!");
});

// Get all buses
app.get("/buses", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM buses ORDER BY bus_id"
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Get buses error:", error.message);
        res.status(500).json({ message: "Database error" });
    }
});

// Get all routes
app.get("/routes", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT routes.*, buses.bus_name, buses.bus_type
            FROM routes
            JOIN buses ON routes.bus_id = buses.bus_id
            ORDER BY routes.route_id
        `);

        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Get routes error:", error.message);
        res.status(500).json({ message: "Database error" });
    }
});

// Search buses by source and destination
app.get("/api/buses/search", async (req, res) => {
    try {
        const { source, destination } = req.query;

        if (!source || !destination) {
            return res.status(400).json({
                message: "Source and destination are required"
            });
        }

        const result = await pool.query(
            `SELECT routes.*, buses.bus_name, buses.bus_type,
                    buses.bus_number, buses.total_seats
             FROM routes
             JOIN buses ON routes.bus_id = buses.bus_id
             WHERE LOWER(routes.source) = LOWER($1)
             AND LOWER(routes.destination) = LOWER($2)`,
            [source, destination]
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Bus search error:", error.message);
        res.status(500).json({ message: "Database error" });
    }
});

// User registration
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !password || (!email && !phone)) {
            return res.status(400).json({
                message: "Name, password, and email or phone are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await pool.query(
            `SELECT * FROM users
             WHERE ($1::text IS NOT NULL AND email = $1)
             OR ($2::text IS NOT NULL AND phone = $2)`,
            [email || null, phone || null]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Account already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, phone, password)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, name, email, phone`,
            [name, email || null, phone || null, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful",
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Registration error:", error.message);
        res.status(500).json({ message: "Registration failed" });
    }
});

// User login
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, phone, password } = req.body;

        if ((!email && !phone) || !password) {
            return res.status(400).json({
                message: "Email or phone and password are required"
            });
        }

        const result = await pool.query(
            `SELECT * FROM users
             WHERE ($1::text IS NOT NULL AND email = $1)
             OR ($2::text IS NOT NULL AND phone = $2)`,
            [email || null, phone || null]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid login details"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid login details"
            });
        }

        const token = jwt.sign(
            { userId: user.user_id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({ message: "Login failed" });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`ABHI BUS server running on port ${PORT}`);
});
