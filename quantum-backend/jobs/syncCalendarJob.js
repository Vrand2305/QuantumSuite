const { exec } = require("child_process");
const fs = require("fs");

function logMensaje(nombre, mensaje) {
  const linea = `[${new Date().toLocaleString()}] ${nombre}: ${mensaje}\n`;
  console.log(linea.trim());
  fs.appendFileSync("./logs/sync.log", linea);
}

function syncCalendarJob() {
  logMensaje("syncCalendar", "⏳ Iniciando sincronización...");
  exec("node syncCalendar.js", (err, stdout, stderr) => {
    if (err) {
      logMensaje("syncCalendar", `❌ Error: ${err.message}`);
      return;
    }
    logMensaje("syncCalendar", "✅ Sincronización completada correctamente.");
    if (stdout) logMensaje("syncCalendar", `Salida: ${stdout.trim()}`);
  });
}

module.exports = syncCalendarJob;
