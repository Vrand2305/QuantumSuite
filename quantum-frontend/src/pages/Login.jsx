import React, { useState } from "react";
import { Container, Form, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (user === "admin" && pass === "1234") {
        localStorage.setItem("q_token", "fake-token");
        navigate("/");
      } else {
        setError("Credenciales incorrectas");
      }
    } catch (err) {
      setError("Error de conexión");
    }
  };

  return (
    <Container
      fluid
      className="d-flex flex-column vh-100 align-items-center justify-content-center"
      style={{ backgroundColor: "var(--qc-bg)" }}
    >
      {/* Logo centrado arriba */}
      <img
        src="/src/assets/logo-quantum.png"
        alt="Quantum Logo"
        className="quantum-logo mb-4"
      />

      {/* Formulario debajo */}
      <Form
        onSubmit={handleSubmit}
        className="p-4 rounded shadow text-center"
        style={{
          width: "340px",
          background: "rgba(10, 15, 15, 0.85)",
          border: "1px solid var(--qc-primary)",
          boxShadow: "0 0 20px rgba(3, 255, 64, 0.2)",
          backdropFilter: "blur(4px)",
        }}
      >
        <h4
          className="mb-3 text-center"
          style={{ color: "var(--qc-primary-light)" }}
        >
          Quantum Control
        </h4>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3">
          <Form.Label>Usuario</Form.Label>
          <Form.Control
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="bg-dark text-light border-0"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="bg-dark text-light border-0"
          />
        </Form.Group>

        <Button
          type="submit"
          className="w-100"
          style={{
            backgroundColor: "#038c3e",
            border: "none",
            boxShadow: "0 0 10px var(--qc-primary-light)",
          }}
        >
          Ingresar
        </Button>
      </Form>
    </Container>
  );
}
