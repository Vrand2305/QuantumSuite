const { google } = require("googleapis");
const { Client } = require("pg");
const fs = require("fs");

// Configuración de Google Sheets
const CREDENTIALS = JSON.parse(fs.readFileSync("credentials.json"));
const SHEET_ID = "1aQ0yvCk_hcwpmaezkC7hqogBtDt12CC39_AVCxMYgPA";
const RANGE = "Transacciones!A2:G"; // nombre exacto de la pestaña

// Configuración de Postgres
const pgClient = new Client({
  user: "quantum",
  host: "localhost",
  database: "quantumdb",
  password: "quantum123",
  port: 5432,
});

async function main() {
  try {
    console.log("Conectando a Google Sheets...");
    const auth = new google.auth.GoogleAuth({
      credentials: CREDENTIALS,
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });
    const sheets = google.sheets({ version: "v4", auth });

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: RANGE,
    });

    const rows = res.data.values;
    if (!rows || rows.length === 0) {
      console.log("No hay datos en la hoja");
      return;
    }
    console.log(`Filas leídas: ${rows.length}`);

    console.log("Conectando a Postgres...");
    await pgClient.connect();

    let insertados = 0;
    for (const row of rows) {
      const [fecha, monto, tipo, categoria, descripcion, cuenta, referencia] = row;

      const montoNum = parseFloat((monto || "0").toString().replace(/[^\d.-]/g, ""));
      const fechaObj = fecha ? new Date(fecha) : new Date();

      await pgClient.query(
        `INSERT INTO transacciones (banco, cuenta, tipo, monto, descripcion, referencia, fecha)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          categoria || "N/A", // usando 'banco' como categoría temporal
          cuenta || "N/A",
          tipo || "Gasto",
          montoNum || 0,
          descripcion || "",
          referencia || "",
          fechaObj,
        ]
      );

      insertados++;
    }

    console.log(`Se insertaron ${insertados} filas en la tabla transacciones`);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await pgClient.end();
    console.log("Conexión cerrada.");
  }
}

main();
