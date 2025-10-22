const express = require("express");
const router = express.Router();
const transaccionesController = require("../controllers/transaccionesController");

// GET /transacciones
router.get("/", transaccionesController.obtenerTransacciones);
router.get("/resumen", transaccionesController.obtenerResumen);
router.get("/resumen/extendido", transaccionesController.obtenerResumenExtendido);


module.exports = router;
