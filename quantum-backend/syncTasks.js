const express = require("express");
const bodyParser = require("body-parser");
const { Client } = require("pg");

const app = express();
app.use(bodyParser.json());

// Conexión a Postgres (contenedor)
const pgClient = new Client({
  user: "quantum",
  host: "localhost",
  database: "quantumdb",
  password: "quantum123",
  port: 5432,
});

pgClient.connect();

// === Endpoint receptor de tareas ===
app.post("/api/sync/tasks", async (req, res) => {
  console.log("Body recibido:", req.body);
  try {
    // Soporta tanto objeto directo como envuelto en Body
    let tarea = req.body;
    if (tarea.Body && Array.isArray(tarea.Body)) {
      tarea = tarea.Body[0];
    }

    if (!tarea || typeof tarea !== "object") {
      return res.status(400).json({ error: "Formato inválido, se esperaba un objeto JSON" });
    }

    const titulo = tarea.title || "(sin título)";
    const lista = tarea.list || "General";
    const estado = tarea.status || "pendiente";
    const fecha_limite = tarea.due || null;
    const google_id = tarea.id;

    // Verificar duplicados antes de insertar
    const existe = await pgClient.query(
      "SELECT id FROM tareas WHERE google_id = $1",
      [google_id]
    );

    if (existe.rowCount === 0) {
      await pgClient.query(
        `INSERT INTO tareas (titulo, lista, estado, fecha_limite, google_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [titulo, lista, estado, fecha_limite, google_id]
      );
      console.log("Tarea nueva agregada:", titulo);
      res.json({ ok: true, nueva: true });
    } else {
      await pgClient.query(
        `UPDATE tareas
         SET titulo = $1, lista = $2, estado = $3, fecha_limite = $4
         WHERE google_id = $5`,
        [titulo, lista, estado, fecha_limite, google_id]
      );
      console.log("Tarea actualizada:", titulo);
      res.json({ ok: true, actualizada: true });
    }
  } catch (err) {
    console.error("Error al guardar tarea:", err);
    res.status(500).json({ error: err.message });
  }
});


// Iniciar servidor
const PORT = 4100;
app.listen(PORT, () => console.log(`🔄 Servidor de syncTasks escuchando en puerto ${PORT}`));
