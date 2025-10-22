import { chromium } from "playwright-chromium";
import fs from "fs";

const USER = "119040390";
const PASS = "qOAUculA3-";

// Cursos activos del cuatrimestre
const CURSOS_ACTIVOS = [
  "PROGRAMACION IV",
  "INTRODUCCION A LA INGENIERIA"
];

(async () => {
  console.log("Iniciando navegador...");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();

  console.log("Iniciando sesión...");
  await page.goto("https://e-campus.uia.ac.cr/login/index.php", { timeout: 60000 });
  await page.fill("#username", USER);
  await page.fill("#password", PASS);
  await page.click("#loginbtn");
  await page.waitForLoadState("networkidle");

  const title = await page.title();
  console.log("Página actual:", title);

  if (title.includes("Entrar al sitio")) {
    console.log("Error: no logró iniciar sesión.");
    await browser.close();
    return;
  }

  console.log("Login correcto. Cargando cursos...");
  await page.goto("https://e-campus.uia.ac.cr/my/courses.php", { timeout: 60000 });
  await page.waitForTimeout(5000);

  // Eliminar duplicados por URL
  const cursos = await page.$$eval("a[href*='/course/view.php?id=']", (links) => {
    const seen = new Set();
    return links
      .map((l) => ({
        nombre: l.innerText.trim(),
        url: l.href,
      }))
      .filter((c) => {
        if (seen.has(c.url)) return false;
        seen.add(c.url);
        return true;
      });
  });

  console.log("Cursos detectados:", cursos.length);

  const seleccionados = cursos.filter((c) =>
    CURSOS_ACTIVOS.some((n) => c.nombre.toLowerCase().includes(n.toLowerCase()))
  );

  if (seleccionados.length === 0) {
    console.log("No se encontraron los cursos especificados.");
  }

  const resultados = [];

  for (const curso of seleccionados) {
    console.log("\nEntrando al curso:", curso.nombre);
    await page.goto(curso.url, { timeout: 60000 });
    await page.waitForLoadState("networkidle");

    const actividades = await page.$$eval(".activity", (acts) =>
      acts.map((a) => {
        const titulo =
          a.querySelector(".activityname, .instancename")?.innerText?.trim() || null;
        const enlace = a.querySelector("a")?.href || null;
        const texto = a.innerText || "";
        const cierre = texto.match(/Cierre:\s*(.*)/)?.[1]?.trim() || null;
        return { titulo, enlace, cierre };
      })
    );

    console.log("Actividades detectadas:", actividades.length);
    for (const act of actividades) {
      if (!act.cierre || !act.enlace) continue;

      console.log(`Tarea: ${act.titulo}`);
      console.log(`Cierre: ${act.cierre}`);

      await page.goto(act.enlace, { timeout: 60000 });
      await page.waitForLoadState("networkidle");

      const estado = await page.evaluate(() => {
        const texto = document.body.innerText;
        if (/Sin entregar/i.test(texto)) return "Pendiente";
        if (/Enviado para calificar/i.test(texto)) return "Entregado";
        if (/Calificado/i.test(texto)) return "Calificado";
        return "Desconocido";
      });

      console.log(`Estado: ${estado}\n`);

      resultados.push({
        curso: curso.nombre,
        tarea: act.titulo,
        cierre: act.cierre,
        estado,
      });
    }
  }

  // Guardar resultados en archivo compartido con n8n
  const outputPath = "/scripts/tareas.json";
  fs.writeFileSync(outputPath, JSON.stringify(resultados, null, 2), "utf-8");
  console.log(`Archivo guardado en: ${outputPath}`);
  console.log("Finalizado.");

  await browser.close();
})();
