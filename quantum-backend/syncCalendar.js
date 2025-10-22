const { google } = require("googleapis");
const fs = require("fs");
const { Client } = require("pg");

// === CONFIGURACIÓN ===

// Credenciales de tu cuenta de servicio
const CREDENTIALS = JSON.parse(fs.readFileSync("credentials.json"));

// ID de tu calendario principal (o el que quieras sincronizar)
const CALENDAR_ID = "bporras2307@gmail.com";

// === Conexión a Postgres (contenedor) ===
const pgClient = new Client({
  user: "quantum",
  host: "localhost",
  database: "quantumdb",
  password: "quantum123",
  port: 5432,
});

async function syncCalendar() {
  try {
    console.log("Conectando a Google Calendar y Postgres...");
    await pgClient.connect();

    const auth = new google.auth.GoogleAuth({
      credentials: CREDENTIALS,
      scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
    });

    const calendar = google.calendar({ version: "v3", auth });

    // Rango de tiempo: eventos desde enero 2025 hasta diciembre 2030
    const startTime = new Date("2025-01-01T00:00:00Z");
    const endTime = new Date("2030-12-31T23:59:59Z");


    const res = await calendar.events.list({
    calendarId: CALENDAR_ID,
    timeMin: startTime.toISOString(),
    timeMax: endTime.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 2500, // límite máximo permitido por Google
    });


    const events = res.data.items;
    console.log(`Eventos encontrados: ${events.length}`);

    for (const ev of events) {
      const titulo = ev.summary || "(sin título)";
      const inicio = ev.start?.dateTime || ev.start?.date || null;
      const fin = ev.end?.dateTime || ev.end?.date || null;
      const descripcion = ev.description || null;
      const lugar = ev.location || null;
      const google_id = ev.id;

      // Evitar duplicados (por ID de Google)
      const existe = await pgClient.query(
        "SELECT id FROM eventos WHERE google_id = $1",
        [google_id]
      );

      if (existe.rowCount === 0) {
        await pgClient.query(
          `INSERT INTO eventos (titulo, inicio, fin, descripcion, lugar, google_id)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [titulo, inicio, fin, descripcion, lugar, google_id]
        );
        console.log(`Agregado: ${titulo} (${inicio})`);
      } else {
        console.log(`Ya existe: ${titulo}`);
      }
    }

    console.log("Sincronización de calendario completa.");
  } catch (err) {
    console.error("Error durante la sincronización:", err.message);
  } finally {
    await pgClient.end();
  }
}

syncCalendar();
