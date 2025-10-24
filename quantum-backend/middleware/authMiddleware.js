// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET;

// ✅ verifica que el token exista y sea válido
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token)
    return res.status(401).json({ error: "Token no proporcionado" });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err)
      return res.status(403).json({ error: "Token inválido o expirado" });

    req.user = decoded; // guarda info del usuario en la request
    next();
  });
}

// ✅ verifica si el usuario tiene el rol requerido
function checkRole(roleRequired) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ error: "Usuario no autenticado" });

    if (req.user.role !== roleRequired)
      return res.status(403).json({ error: "Acceso denegado" });

    next();
  };
}

module.exports = { verifyToken, checkRole };
