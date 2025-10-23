const { exec } = require("child_process");
const path = require("path");

module.exports = function syncTransaccionesJob() {
  const scriptPath = path.join(__dirname, "../syncObligaciones.js"); // ajustá acá si lo cambiás
  exec(`node "${scriptPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error("❌ Error al ejecutar syncTransaccionesJob:", error.message);
      return;
    }
    if (stderr) console.error(stderr);
    console.log(stdout);
  });
};
