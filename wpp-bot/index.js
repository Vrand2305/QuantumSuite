// index.js
const express = require('express');
const { create } = require('@wppconnect-team/wppconnect');
const axios = require('axios');

(async () => {
  // 1) Inicializa WPP Connect
  const client = await create('mi-sesion', {
    headless: true,
    catchQR: true,
    puppeteerOptions: { args: ['--no-sandbox'] },
  });
  console.log('🤖 WPP Connect iniciado. Esperando mensajes...');

  // 2) Cada vez que llegue un mensaje, haz POST a n8n
  client.onMessage(async msg => {
    try {
      // si es audio
      if (msg.type === 'ptt') {
        const mediaData = await client.downloadMedia(msg);
        msg.audioBase64 = mediaData.split(',')[1];
        msg.audioMime = msg.mimetype;
      }

      // 🔹 Detectar si es respuesta de lista
      if (
        msg.type === 'list_response' || // algunos builds lo marcan así
        (msg.body && (msg.body.startsWith("✅") || msg.body.startsWith("❌")))
      ) {
        try {
          await axios.post('http://localhost:5678/webhook/fixedpayments', msg);
          console.log("✅ Respuesta de lista enviada a Fixed Payments:", msg.body);
        } catch (err) {
          console.error("❌ Error enviando a Fixed Payments:", err.message);
        }
        return; // no sigue al Brain
      }

      // 🔹 Mensajes normales → al Brain
      const brainWebhook = 'http://localhost:5678/webhook/c7533ac7-d0dd-4ddc-9754-faad74149193';
      try {
        await axios.post(brainWebhook, msg);
        console.log("✅ Mensaje reenviado a Brain:", msg.body);
      } catch (err) {
        console.error("❌ Error enviando a Brain:", err.message);
      }

    } catch (err) {
      console.error('❌ Error general en onMessage:', err.message);
    }
  });

  // 3) Servidor para exponer /sendText (luego lo usaremos desde n8n)
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.get('/sendText', async (req, res) => {
    const { session, number, text } = req.query;
    console.log('⏩ sendText called with:', { session, number, text });
    if (session !== 'mi-sesion' || !number || !text) {
      return res.status(400).send('Faltan parámetros');
    }
    try {
      await client.sendText(number, text);
      return res.json({ ok: true });
    } catch (err) {
      console.error('❌ Error en sendText:', err);
      return res.status(500).json({ error: err.toString() });
    }
  });

  // 4) Endpoint para enviar archivos (ej: HTML, PDF, imágenes…)
  app.post('/sendFile', async (req, res) => {
    const { session, number, base64, filename, caption } = req.body || {};
    console.log('⏩ sendFile called with:', { session, number, filename });

    if (session !== 'mi-sesion' || !number || !base64 || !filename) {
      return res.status(400).send('Faltan parámetros');
    }

    try {
      await client.sendFile(
        number,       // destinatario (ej: 50661002099@c.us)
        base64,       // contenido base64 (ej: $binary.html.data en n8n)
        filename,     // nombre del archivo (ej: resumen.html)
        caption || '' // texto opcional que acompaña el archivo
      );
      return res.json({ ok: true, filename });
    } catch (err) {
      console.error('❌ Error en sendFile:', err);
      return res.status(500).json({ error: err.toString() });
    }
  });

  // 5) Endpoint para enviar List Messages (interactivos)
  app.post('/sendListMessage', async (req, res) => {
    const { session, number, message, options } = req.body || {};
    console.log('⏩ sendListMessage called with:', { session, number, message });

    if (session !== 'mi-sesion' || !number || !message || !options) {
      return res.status(400).send('Faltan parámetros');
    }

    try {
      await client.sendListMessage(number, {
        buttonText: options.buttonText,
        description: message,
        sections: options.sections,
        listType: options.listType || 1
      });
      return res.json({ ok: true });
    } catch (err) {
      console.error('❌ Error en sendListMessage:', err);
      return res.status(500).json({ error: err.toString() });
    }
  });

  const PORT = 21465;
  app.listen(PORT, () =>
    console.log(`🚀 API WPP conectada y escuchando en http://localhost:${PORT}`)
  );
})();
