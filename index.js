import express from "express";
import pkg from "pg";
import cors from "cors";

const { Pool } = pkg;
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "postgres_crud",
  password: "123456",
  port: 5432,
});

const app = express();
app.use(
  cors({
    origin: "http://localhost:5000",
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);
app.use(express.json());

// CREATE
app.post("/create-user", async (req, res) => {
  try {
    const { name, email, age } = req.body;
    const result = await pool.query(
      "INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *",
      [name, email, age]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// READ ALL
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("select * from users order by id asc");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// READ ONE
app.get("/user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("select * from users where id = $1", [id]);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//UPDATE
app.put("/update-user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age } = req.body;
    const result = await pool.query(
      "Update users set name = $1, email = $2, age = $3 where id = $4 returning *",
      [name, email, age, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//DELETE
app.delete("/delete-user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("delete from users where id = $1", [id]);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

pool
  .connect()
  .then(() => console.log("✅ PostgreSQL Connected Successfully!"))
  .catch((err) => console.error("❌ Connection Error:", err));

const PORT = 5001;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
