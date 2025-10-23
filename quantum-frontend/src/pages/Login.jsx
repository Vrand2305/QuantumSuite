import React, { useState } from "react";
import { Container, Form, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "../styles/QuantumButton.css";

export default function Login() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/login", {
        username: user,
        password: pass,
      });

      if (res.data.token) {
        localStorage.setItem("q_token", res.data.token);
        navigate("/");
      } else {
        setError("Credenciales incorrectas");
      }
    } catch (err) {
      console.error(err);
      setError("Error de conexión o credenciales inválidas");
    }
  };

  return (
    <Container
      fluid
      className="d-flex flex-column vh-100 align-items-center justify-content-center"
      style={{ backgroundColor: "var(--qc-bg)", fontFamily: "var(--qc-font)" }}
    >
      {/* LOGO */}
      <img
        src="/src/assets/logo-quantum.png"
        alt="Quantum Logo"
        className="quantum-logo mb-4"
      />

      {/* FORMULARIO */}
      <Form
        onSubmit={handleSubmit}
        className="p-4 rounded shadow text-center"
        style={{
          width: "340px",
          background: "rgba(10, 15, 15, 0.85)",
          border: "1px solid var(--qc-primary)",
          boxShadow: "0 0 20px rgba(3, 255, 64, 0.2)",
          backdropFilter: "blur(4px)",
          fontFamily: "var(--qc-font)",
        }}
      >
        <h4
          className="mb-3 text-center"
          style={{ color: "var(--qc-highlight)" }}
        >
          Quantum Control
        </h4>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3 text-start">
          <Form.Label style={{ color: "var(--qc-text-muted)" }}>
            Usuario
          </Form.Label>
          <Form.Control
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="bg-dark text-light border-0"
            placeholder="Ingrese su usuario"
          />
        </Form.Group>

        <Form.Group className="mb-4 text-start">
          <Form.Label style={{ color: "var(--qc-text-muted)" }}>
            Contraseña
          </Form.Label>
          <Form.Control
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="bg-dark text-light border-0"
            placeholder="********"
          />
        </Form.Group>

        {/* BOTÓN PERSONALIZADO */}
        <button type="submit" className="button">
          <svg
            className="w-6 h-6"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75"
              strokeLinejoin="round"
              strokeLinecap="round"
            ></path>
          </svg>
          <div className="text">Ingresar</div>
        </button>
      </Form>
    </Container>
  );
}
