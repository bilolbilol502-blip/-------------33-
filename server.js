require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");

const app = express();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

// Barcha mashinalarni olish
app.get("/api/cars", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM cars ORDER BY id");
    return res.json(result.rows);
  } catch (error) {
    return next(error);
  }
});

// Bitta mashinani ID bo'yicha olish
app.get("/api/cars/:id", async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "id qiymati noto‘g‘ri" });
  }

  try {
    const result = await pool.query("SELECT * FROM cars WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Mashina topilmadi" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

// Yangi mashina qo'shish
app.post("/api/cars", async (req, res, next) => {
  const { model, daily_price, year } = req.body;

  if (
    typeof model !== "string" ||
    !model.trim() ||
    !Number.isInteger(daily_price) ||
    !Number.isInteger(year)
  ) {
    return res.status(400).json({ error: "model, daily_price va year qiymatlari noto‘g‘ri" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO cars (model, daily_price, year) VALUES ($1, $2, $3) RETURNING *",
      [model.trim(), daily_price, year]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

// Mashina narxini o'zgartirish
app.put("/api/cars/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  const { daily_price } = req.body;

  if (!Number.isInteger(id) || id < 1 || !Number.isInteger(daily_price)) {
    return res.status(400).json({ error: "id yoki daily_price qiymati noto‘g‘ri" });
  }

  try {
    const result = await pool.query(
      "UPDATE cars SET daily_price = $1 WHERE id = $2 RETURNING *",
      [daily_price, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Mashina topilmadi" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

// Mashinani o'chirish
app.delete("/api/cars/:id", async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "id qiymati noto‘g‘ri" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM cars WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Mashina topilmadi" });
    }

    return res.json({ message: "Mashina o‘chirildi", car: result.rows[0] });
  } catch (error) {
    return next(error);
  }
});

// Xatoliklarni ushlash (doim eng pastda turishi kerak)
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Serverda xatolik yuz berdi" });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server http://localhost:${PORT} manzilida ishga tushdi`);
});

// Jarayon o'z-o'zidan yopilib qolmasligi uchun
setInterval(() => {}, 1000 * 60 * 60);
