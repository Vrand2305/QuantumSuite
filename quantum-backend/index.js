const express = require("express");
const cors = require("cors");
const fs = require("fs");

// === Rutas existentes ===
const transaccionesRoutes = require("./routes/transacciones");
const obligacionesRoutes = require("./routes/obligaciones");

// === Nuevas rutas (autenticación y usuarios) ===
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");

// === Jobs existentes ===
const syncObligacionesJob = require("./jobs/syncObligacionesJob");
const syncCalendarJob = require("./jobs/syncCalendarJob");
const syncTransaccionesJob = require("./jobs/syncTransaccionesJob");

// === Crear carpeta de logs si no existe ===
if (!fs.existsSync("./logs")) {
  fs.mkdirSync("./logs");
  console.log("Carpeta de logs creada.");
}

// === App base ===
const app = express();
app.use("/api/users", require("./routes/users"));
app.use("/api/auth", require("./routes/auth"));
app.use(cors());
app.use(express.json());

// === Endpoint raíz ===
app.get("/", (req, res) => {
  console.log("➡️ GET / fue solicitado");
  res.send("🚀 API Quantum Backend en línea");
});

// === Endpoints principales existentes ===
app.use("/transacciones", transaccionesRoutes);
app.use("/obligaciones", obligacionesRoutes);

// === Nuevos endpoints de autenticación y usuarios ===
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// === Sincronizaciones automáticas ===
// Ejecutan los scripts cada 20 minutos
setInterval(syncObligacionesJob, 20 * 60 * 1000);
setInterval(syncCalendarJob, 20 * 60 * 1000);
setInterval(syncTransaccionesJob, 20 * 60 * 1000);

// === Sincronización especial: Google Tasks ===
require("./syncTasks");

// === Servidor HTTP ===
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log("Sincronizaciones automáticas activadas cada 20 minutos.");
});
