const pool = require('../db/pool');

exports.obtenerTransacciones = async (req, res) => {
  try {
    let { inicio, fin, tipo, pagina = 1, limite = 20 } = req.query;

    // --- Validaciones básicas ---
    pagina = parseInt(pagina);
    limite = parseInt(limite);

    // Si no son números válidos, se reinician
    if (isNaN(pagina) || pagina < 1) pagina = 1;
    if (isNaN(limite) || limite < 1) limite = 20;
    if (limite > 100) limite = 100; // límite máximo de seguridad

    // Validar tipo de transacción (solo gasto/ingreso)
    if (tipo) {
      tipo = tipo.toLowerCase();
      if (!["gasto", "ingreso"].includes(tipo)) {
        return res
          .status(400)
          .json({ error: "El parámetro 'tipo' solo puede ser 'gasto' o 'ingreso'." });
      }
    }

    // --- Construcción del query dinámico ---
    let query = "SELECT * FROM transacciones";
    const condiciones = [];
    const valores = [];

    if (tipo) {
      valores.push(tipo);
      condiciones.push(`LOWER(tipo) = LOWER($${valores.length})`);
    }

    if (inicio) {
      valores.push(inicio);
      condiciones.push(`fecha >= $${valores.length}`);
    }

    if (fin) {
      valores.push(fin);
      condiciones.push(`fecha <= $${valores.length}`);
    }

    if (condiciones.length > 0) {
      query += " WHERE " + condiciones.join(" AND ");
    }

    // Calcular offset y agregar límite/orden
    const offset = (pagina - 1) * limite;
    query += ` ORDER BY fecha DESC LIMIT $${valores.length + 1} OFFSET $${valores.length + 2}`;
    valores.push(limite, offset);

    // --- Ejecución del query ---
    const result = await pool.query(query, valores);

    res.json({
      pagina,
      limite,
      total: result.rowCount,
      datos: result.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener transacciones" });
  }
};

exports.obtenerResumen = async (req, res) => {
  try {
    // Totales generales
    const totales = await pool.query(`
      SELECT 
        SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END) AS total_gastos,
        SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END) AS total_ingresos
      FROM transacciones
    `);

    const { total_gastos, total_ingresos } = totales.rows[0];
    const saldo_neto = (total_ingresos || 0) - (total_gastos || 0);

    // Totales por mes
    const resumenMes = await pool.query(`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', fecha), 'YYYY-MM') AS mes,
        SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END) AS gastos,
        SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END) AS ingresos
      FROM transacciones
      GROUP BY mes
      ORDER BY mes DESC
    `);

    res.json({
      total_gastos: parseFloat(total_gastos) || 0,
      total_ingresos: parseFloat(total_ingresos) || 0,
      saldo_neto,
      por_mes: resumenMes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el resumen" });
  }
};
// Agregar esto al final de controllers/transaccionesController.js

exports.obtenerResumenExtendido = async (req, res) => {
  try {
    // Totales generales
    const totales = await pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END),0) AS total_gastos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS total_ingresos
      FROM transacciones
    `);

    const total_gastos = parseFloat(totales.rows[0].total_gastos) || 0;
    const total_ingresos = parseFloat(totales.rows[0].total_ingresos) || 0;
    const saldo_neto = total_ingresos - total_gastos;

    // Totales por mes
    const resumenMes = await pool.query(`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', fecha), 'YYYY-MM') AS mes,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END),0) AS gastos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS ingresos
      FROM transacciones
      GROUP BY mes
      ORDER BY mes DESC
    `);

    // Totales por banco
    const porBanco = await pool.query(`
      SELECT 
        banco,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END),0) AS total_gastos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS total_ingresos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN -monto WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS saldo
      FROM transacciones
      GROUP BY banco
      ORDER BY saldo DESC NULLS LAST
    `);

    // Totales por cuenta
    const porCuenta = await pool.query(`
      SELECT 
        cuenta,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN monto ELSE 0 END),0) AS total_gastos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS total_ingresos,
        COALESCE(SUM(CASE WHEN LOWER(tipo) = 'gasto' THEN -monto WHEN LOWER(tipo) = 'ingreso' THEN monto ELSE 0 END),0) AS saldo
      FROM transacciones
      GROUP BY cuenta
      ORDER BY saldo DESC NULLS LAST
      LIMIT 50
    `);

    res.json({
      total_gastos,
      total_ingresos,
      saldo_neto,
      por_mes: resumenMes.rows,
      por_banco: porBanco.rows,
      por_cuenta: porCuenta.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el resumen extendido" });
  }
};
