// routes/users.js
const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// =====================================================
// 🔹 Obtener todos los usuarios (solo admin)
// =====================================================
router.get("/", verifyToken, checkRole("admin"), async (req, res) => {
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

// =====================================================
// 🔹 Actualizar usuario (solo admin)
// =====================================================
router.put("/:id", verifyToken, checkRole("admin"), async (req, res) => {
  const { username, email, role } = req.body;
  try {
    const roleRes = await pool.query("SELECT id FROM roles WHERE name = $1", [role]);
    if (roleRes.rows.length === 0)
      return res.status(400).json({ error: "Rol no válido" });

    const role_id = roleRes.rows[0].id;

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

// =====================================================
// 🔹 Eliminar usuario y reordenar IDs (solo admin)
// =====================================================
router.delete("/:id", verifyToken, checkRole("admin"), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1️⃣ Eliminar el usuario indicado
    await client.query("DELETE FROM quantum_users WHERE id = $1", [req.params.id]);

    // 2️⃣ Verificar si quedan usuarios
    const { rows } = await client.query("SELECT COUNT(*) AS total FROM quantum_users");
    const total = parseInt(rows[0].total);

    if (total > 0) {
      // 3️⃣ Recrear tabla temporal con IDs consecutivos
      await client.query(`
        CREATE TEMP TABLE temp_users AS
        SELECT ROW_NUMBER() OVER (ORDER BY id) AS id,
               username, email, password, role_id
        FROM quantum_users
        ORDER BY id;
      `);

      // 4️⃣ Vaciar tabla original y resetear identidad
      await client.query("TRUNCATE TABLE quantum_users RESTART IDENTITY CASCADE");

      // 5️⃣ Insertar de nuevo los usuarios renumerados
      await client.query(`
        INSERT INTO quantum_users (id, username, email, password, role_id)
        SELECT id, username, email, password, role_id FROM temp_users;
      `);

      // 6️⃣ Ajustar manualmente el contador de secuencia
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('quantum_users', 'id'),
          (SELECT COALESCE(MAX(id), 0) + 1 FROM quantum_users),
          false
        );
      `);
    } else {
      // si no quedan usuarios, reiniciar a 1
      await client.query("ALTER SEQUENCE quantum_users_id_seq RESTART WITH 1");
    }

    await client.query("COMMIT");
    console.log("✅ Tabla reordenada con IDs consecutivos y secuencia sincronizada.");

    res.json({ success: true, message: "Usuario eliminado y IDs reiniciados correctamente" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Error al eliminar usuario:", err);
    res.status(500).json({ error: "Error al reordenar usuarios" });
  } finally {
    client.release();
  }
});

module.exports = router;
