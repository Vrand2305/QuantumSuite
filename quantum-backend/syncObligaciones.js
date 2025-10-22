const { MongoClient } = require("mongodb");
const { Client } = require("pg");

async function syncObligaciones() {
  // Conexión a Mongo (local sin autenticación)
  const mongoUrl = "mongodb://localhost:27017/quantum";
  const mongoDbName = "quantum";
  const mongoCollection = "fixed_payments";

  // Conexión a Postgres (contenedor)
  const pgClient = new Client({
    user: "quantum",
    host: "localhost",
    database: "quantumdb",
    password: "quantum123",
    port: 5432,
  });

  try {
    await pgClient.connect();
    const mongoClient = new MongoClient(mongoUrl);
    await mongoClient.connect();

    console.log("Conectado correctamente a Mongo.");
    const db = mongoClient.db(mongoDbName);
    const collection = db.collection(mongoCollection);

    const obligaciones = await collection.find({}).toArray();
    console.log(`Obligaciones encontradas: ${obligaciones.length}`);

    for (const ob of obligaciones) {
      const nombre =
        ob.obligacion || ob.nombre || ob.name || ob.descripcion || "Obligación sin nombre";
      const monto = parseFloat(ob.monto || ob.amount || ob.valor || 0);

      // Construir fecha a partir de 'dia_pago'
      let fecha = null;

      if (ob.dia_pago) {
        const hoy = new Date();
        const year = hoy.getFullYear();
        const month = hoy.getMonth();

        if (typeof ob.dia_pago === "number") {
          fecha = new Date(year, month, ob.dia_pago);
        } else if (typeof ob.dia_pago === "string") {
          const texto = ob.dia_pago.toLowerCase();
          if (texto.includes("fin")) {
            // Último día del mes
            fecha = new Date(year, month + 1, 0);
          } else if (texto.includes("quincena")) {
            // Día 15 por defecto
            fecha = new Date(year, month, 15);
          } else {
            // Intentar convertir el string a número (por si viene como "12")
            const diaNum = parseInt(texto);
            if (!isNaN(diaNum)) fecha = new Date(year, month, diaNum);
          }
        }
      }

      // Si sigue sin fecha, se salta
      if (!fecha) {
        console.log(`Saltando ${nombre} (sin fecha válida)`);
        continue;
      }

      const frecuencia = ob.frecuencia || "mensual";
      const cuenta_pago = ob.cuenta_pago || ob.metodo_pago || null;
      const categoria = ob.categoria || null;
      const estado = "pendiente";
      const usuario_id = null;

      // Evitar duplicados
      const existe = await pgClient.query(
        "SELECT id FROM obligaciones WHERE nombre = $1 AND fecha_vencimiento = $2",
        [nombre, fecha]
      );

      if (existe.rowCount === 0) {
        await pgClient.query(
          `INSERT INTO obligaciones 
            (nombre, monto, frecuencia, fecha_vencimiento, cuenta_pago, categoria, estado, usuario_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [nombre, monto, frecuencia, fecha, cuenta_pago, categoria, estado, usuario_id]
        );

        console.log(
          `Agregada: ${nombre} (${fecha.toISOString().split("T")[0]}) - ${frecuencia}`
        );
      } else {
        console.log(
          `Ya existe: ${nombre} (${fecha.toISOString().split("T")[0]})`
        );
      }
    }

    console.log("Sincronización completa.");
    await mongoClient.close();
    await pgClient.end();
  } catch (err) {
    console.error("Error durante la sincronización:", err.message);
  }
}

syncObligaciones();
