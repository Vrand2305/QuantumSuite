const express = require("express");
const router = express.Router();
const obligacionesController = require("../controllers/obligacionesController");

router.get("/", obligacionesController.obtenerObligaciones);
router.post("/", obligacionesController.crearObligacion);

module.exports = router;
