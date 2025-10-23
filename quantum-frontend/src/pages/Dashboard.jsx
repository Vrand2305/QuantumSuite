import React from "react";
import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("q_token");

  let username = "";
  if (token) {
    try {
      const decoded = jwtDecode(token);
      username = decoded.username;
    } catch (err) {
      console.error("Error al decodificar token:", err);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("q_token");
    navigate("/login");
  };

  return (
    <>
      <Header />
      <main
        className="d-flex flex-column align-items-center justify-content-center text-center min-vh-100"
        style={{
          color: "var(--qc-text)",
          background:
            "radial-gradient(circle at center, rgba(3,255,64,0.05) 0%, rgba(2,89,81,0.04) 40%, #013030 100%)",
        }}
      >
        <h2 style={{ color: "var(--qc-highlight)", fontWeight: 600 }}>
          Bienvenido, {username || "Usuario"}
        </h2>
        <p style={{ color: "var(--qc-text-muted)", maxWidth: "600px" }}>
          Este es tu panel de control Quantum. Desde aquí podés administrar
          todas tus funciones según tus permisos.
        </p>
        <Button
          onClick={handleLogout}
          style={{
            border: "1px solid var(--qc-highlight)",
            color: "var(--qc-highlight)",
            background: "transparent",
            borderRadius: "25px",
            padding: "6px 20px",
            marginTop: "25px",
            textTransform: "uppercase",
          }}
        >
          Cerrar sesión
        </Button>
      </main>
      <Footer />
    </>
  );
}
