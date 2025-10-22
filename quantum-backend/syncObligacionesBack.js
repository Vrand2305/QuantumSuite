const { MongoClient } = require("mongodb");
const { Client } = require("pg");

async function syncObligacionesBack() {
  // Conexión a Postgres (contenedor)
  const pgClient = new Client({
    user: "quantum",
    host: "localhost",
    database: "quantumdb",
    password: "quantum123",
    port: 5432,
  });

  // Conexión a Mongo (local)
  const mongoUrl = "mongodb://localhost:27017/quantum";
  const mongoDbName = "quantum";
  const mongoCollection = "fixed_payments";

  try {
    await pgClient.connect();
    const mongoClient = new MongoClient(mongoUrl);
    await mongoClient.connect();

    console.log("Conectado a Postgres y Mongo.");

    const db = mongoClient.db(mongoDbName);
    const collection = db.collection(mongoCollection);

    // 1. Leer las obligaciones de Postgres
    const res = await pgClient.query("SELECT nombre, monto, estado, fecha_vencimiento FROM obligaciones");
    const obligaciones = res.rows;
    console.log(`Obligaciones cargadas desde Postgres: ${obligaciones.length}`);

    // 2. Recorrer y actualizar en Mongo
    for (const ob of obligaciones) {
      const filtro = { obligacion: ob.nombre };
      const update = {
        $set: {
          monto: ob.monto,
          estado: ob.estado,
          fecha_vencimiento: ob.fecha_vencimiento,
          actualizado_en: new Date()
        },
      };

      const result = await collection.updateOne(filtro, update);

      if (result.matchedCount > 0) {
        console.log(`Actualizada en Mongo: ${ob.nombre} (${ob.estado})`);
      } else {
        console.log(`No encontrada en Mongo: ${ob.nombre}`);
      }
    }

    console.log("Sincronización inversa completa.");
    await mongoClient.close();
    await pgClient.end();
  } catch (err) {
    console.error("Error en la sincronización inversa:", err.message);
  }
}

syncObligacionesBack();
