const { exec } = require("child_process");
const fs = require("fs");

function logMensaje(nombre, mensaje) {
  const linea = `[${new Date().toLocaleString()}] ${nombre}: ${mensaje}\n`;
  console.log(linea.trim());
  fs.appendFileSync("./logs/sync.log", linea);
}

function syncObligacionesJob() {
  logMensaje("syncObligaciones", "⏳ Iniciando sincronización...");
  exec("node syncObligaciones.js", (err, stdout, stderr) => {
    if (err) {
      logMensaje("syncObligaciones", `❌ Error: ${err.message}`);
      return;
    }
    logMensaje("syncObligaciones", "✅ Sincronización completada correctamente.");
    if (stdout) logMensaje("syncObligaciones", `Salida: ${stdout.trim()}`);
  });
}

module.exports = syncObligacionesJob;
