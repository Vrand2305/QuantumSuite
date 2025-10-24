// routes/auth.js
require("dotenv").config();
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db/pool");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

const SECRET = process.env.JWT_SECRET;

// =====================================================
// 🧩 REGISTRO DE USUARIO (solo administradores)
// =====================================================
router.post("/register", verifyToken, checkRole("admin"), async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // === VALIDACIONES ===
    if (!username || !email || !password || !role)
      return res
        .status(400)
        .json({ error: "Todos los campos son obligatorios" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ error: "Correo inválido" });

    if (password.length < 8 || !/[A-Z]/.test(password))
      return res.status(400).json({
        error:
          "La contraseña debe tener al menos 8 caracteres y una mayúscula",
      });

    // === VALIDAR ROL ===
    const roleRes = await pool.query("SELECT id FROM roles WHERE name = $1", [
      role,
    ]);
    if (roleRes.rows.length === 0)
      return res.status(400).json({ error: "Rol no válido" });

    const role_id = roleRes.rows[0].id;
    const hashed = await bcrypt.hash(password, 10);

    // === EVITAR DUPLICADOS ===
    const existe = await pool.query(
      "SELECT id FROM quantum_users WHERE username = $1 OR email = $2",
      [username, email]
    );
    if (existe.rowCount > 0)
      return res
        .status(400)
        .json({ error: "El usuario o correo ya existe" });

    // === INSERTAR USUARIO ===
    const result = await pool.query(
      "INSERT INTO quantum_users (username, email, password, role_id) VALUES ($1, $2, $3, $4) RETURNING id",
      [username, email, hashed, role_id]
    );

    res.status(201).json({ success: true, userId: result.rows[0].id });
  } catch (err) {
    console.error("Error al registrar usuario:", err);
    res.status(500).json({ error: "Error al registrar usuario" });
  }
});

// =====================================================
// 🔑 LOGIN
// =====================================================
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  console.log("🔍 Body recibido:", req.body);

  try {
    if (!username || !password)
      return res
        .status(400)
        .json({ error: "Usuario y contraseña son obligatorios" });

    const userRes = await pool.query(
      `SELECT u.*, r.name AS role_name
       FROM quantum_users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.username = $1`,
      [username.trim()]
    );

    const user = userRes.rows[0];
    if (!user) return res.status(400).json({ error: "Usuario no encontrado" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Contraseña incorrecta" });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role_name },
      SECRET,
      { expiresIn: "8h" }
    );

    res.json({ token, role: user.role_name });
  } catch (err) {
    console.error("Error en login:", err);
    res.status(500).json({ error: "Error en el login" });
  }
});

module.exports = router;
