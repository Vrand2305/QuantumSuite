const { exec } = require("child_process");
const fs = require("fs");

function logMensaje(nombre, mensaje) {
  const linea = `[${new Date().toLocaleString()}] ${nombre}: ${mensaje}\n`;
  console.log(linea.trim());
  fs.appendFileSync("./logs/sync.log", linea);
}

function syncTransaccionesJob() {
  logMensaje("syncTransacciones", "⏳ Iniciando sincronización...");
  exec("node syncTransacciones.js", (err, stdout, stderr) => {
    if (err) {
      logMensaje("syncTransacciones", `❌ Error: ${err.message}`);
      return;
    }
    logMensaje("syncTransacciones", "✅ Sincronización completada correctamente.");
    if (stdout) logMensaje("syncTransacciones", `Salida: ${stdout.trim()}`);
  });
}

module.exports = syncTransaccionesJob;
