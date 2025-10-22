const express = require("express");
const cors = require("cors");
const fs = require("fs");

// Rutas
const transaccionesRoutes = require("./routes/transacciones");
const obligacionesRoutes = require("./routes/obligaciones");

// Jobs
const syncObligacionesJob = require("./jobs/syncObligacionesJob");
const syncCalendarJob = require("./jobs/syncCalendarJob");
const syncTransaccionesJob = require("./jobs/syncTransaccionesJob");

// Crear carpeta de logs si no existe
if (!fs.existsSync("./logs")) {
  fs.mkdirSync("./logs");
  console.log("Carpeta de logs creada.");
}

// App base
const app = express();
app.use(cors());
app.use(express.json());

// Endpoint raíz
app.get("/", (req, res) => res.send("API Quantum backend en línea"));

// Endpoints principales
app.use("/transacciones", transaccionesRoutes);
app.use("/obligaciones", obligacionesRoutes);

// === Sincronizaciones automáticas ===
// Ejecutan los scripts cada 20 minutos
setInterval(syncObligacionesJob, 20 * 60 * 1000);
setInterval(syncCalendarJob, 20 * 60 * 1000);
setInterval(syncTransaccionesJob, 20 * 60 * 1000);

// === Sincronización especial: Google Tasks ===
// Esta se mantiene activa escuchando por su cuenta
require("./syncTasks");

// Servidor HTTP
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log("Sincronizaciones automáticas activadas cada 20 minutos.");
});
