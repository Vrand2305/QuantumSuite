const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const bcrypt = require("bcrypt");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// === 🔹 Obtener todos los usuarios (solo admin)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.username, u.email, r.name AS role_name
      FROM quantum_users u
      LEFT JOIN roles r ON u.role_id = r.id
      ORDER BY u.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error al obtener usuarios:", err);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// === 🔹 Crear usuario nuevo (solo admin)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  const { username, email, password, role } = req.body;
  try {
    // Buscar el ID del rol
    const roleRes = await pool.query("SELECT id FROM roles WHERE name = $1", [role]);
    if (roleRes.rows.length === 0) {
      return res.status(400).json({ error: "Rol no válido" });
    }

    const role_id = roleRes.rows[0].id;
    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO quantum_users (username, email, password, role_id) VALUES ($1, $2, $3, $4) RETURNING id",
      [username, email, hashed, role_id]
    );

    res.json({ success: true, userId: result.rows[0].id });
  } catch (err) {
    console.error("Error al registrar usuario:", err);
    res.status(500).json({ error: "Error al registrar usuario" });
  }
});

// === 🔹 Actualizar usuario
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  const { username, email, role } = req.body;
  try {
    const roleRes = await pool.query("SELECT id FROM roles WHERE name = $1", [role]);
    const role_id = roleRes.rows[0]?.id || null;

    await pool.query(
      "UPDATE quantum_users SET username=$1, email=$2, role_id=$3 WHERE id=$4",
      [username, email, role_id, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Error al actualizar usuario:", err);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
});

// === 🔹 Eliminar usuario
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM quantum_users WHERE id=$1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error al eliminar usuario:", err);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

module.exports = router;
