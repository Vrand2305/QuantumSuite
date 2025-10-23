const pool = require('../db/pool');

// Obtener todas las obligaciones (con filtros opcionales)
exports.obtenerObligaciones = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    let query = "SELECT * FROM obligaciones";
    const valores = [];
    const condiciones = [];

    if (desde) {
      valores.push(desde);
      condiciones.push(`fecha_vencimiento >= $${valores.length}`);
    }
    if (hasta) {
      valores.push(hasta);
      condiciones.push(`fecha_vencimiento <= $${valores.length}`);
    }

    if (condiciones.length > 0) {
      query += " WHERE " + condiciones.join(" AND ");
    }

    query += " ORDER BY fecha_vencimiento ASC";
    const result = await pool.query(query, valores);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener obligaciones" });
  }
};

// Agregar obligación manualmente (opcional)
exports.crearObligacion = async (req, res) => {
  try {
    const { nombre, monto, fecha_vencimiento } = req.body;
    if (!nombre || !fecha_vencimiento) {
      return res.status(400).json({ error: "Nombre y fecha son requeridos" });
    }

    const result = await pool.query(
      `INSERT INTO obligaciones (nombre, monto, fecha_vencimiento)
       VALUES ($1, $2, $3) RETURNING *`,
      [nombre, monto || 0, fecha_vencimiento]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear obligación" });
  }
};
