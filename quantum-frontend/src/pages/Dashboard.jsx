import React from "react";
import { Container } from "react-bootstrap";

export default function Dashboard() {
  return (
   <Container
    fluid
    className="min-vh-100 py-4"
    style={{ backgroundColor: "var(--qc-bg)", color: "var(--qc-text)" }}
    >
    <h3 style={{ color: "var(--qc-primary-light)" }}>Panel Quantum Control</h3>
    <p style={{ color: "var(--qc-text-muted)" }}>
        Acá vas a ver las tareas, sincronizaciones y logs.
    </p>
    </Container>
  );
}
