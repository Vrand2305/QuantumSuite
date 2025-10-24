require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");


// === App base ===
const app = express();
app.use(cors());
app.use(express.json());

// === Importar rutas ===
const transaccionesRoutes = require("./routes/transacciones");
const obligacionesRoutes = require("./routes/obligaciones");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");


// === Importar jobs ===
const syncObligacionesJob = require("./jobs/syncObligacionesJob");
const syncCalendarJob = require("./jobs/syncCalendarJob");
const syncTransaccionesJob = require("./jobs/syncTransaccionesJob");

// === Crear carpeta de logs si no existe ===
if (!fs.existsSync("./logs")) {
  fs.mkdirSync("./logs");
  console.log("📂 Carpeta de logs creada.");
}

// === Endpoint raíz ===
app.get("/", (req, res) => {
  console.log("➡️ GET / fue solicitado");
  res.send("🚀 API Quantum Backend en línea");
});

// === Rutas principales ===
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/transacciones", transaccionesRoutes);
app.use("/obligaciones", obligacionesRoutes);

// === Sincronizaciones automáticas ===
setInterval(syncObligacionesJob, 20 * 60 * 1000);
setInterval(syncCalendarJob, 20 * 60 * 1000);
setInterval(syncTransaccionesJob, 20 * 60 * 1000);

// === Sincronización especial: Google Tasks ===
require("./syncTasks");

// === Servidor HTTP ===
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log("⏱️ Sincronizaciones automáticas activadas cada 20 minutos.");
});
