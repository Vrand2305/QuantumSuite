import React, { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { Container, Table, Button, Modal, Alert } from "react-bootstrap";
import api from "../../api/api";
import UsuarioForm from "../../components/forms/UsuarioForm";

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [usuarioEdit, setUsuarioEdit] = useState(null);
  const [errorGlobal, setErrorGlobal] = useState("");

  // === Obtener usuarios desde el backend ===
  const fetchUsuarios = async () => {
    try {
      const token = localStorage.getItem("q_token");
      const res = await api.get("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsuarios(res.data);
      setErrorGlobal("");
    } catch (err) {
      console.error("❌ Error al obtener usuarios:", err);
      setErrorGlobal("No se pudieron cargar los usuarios");
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  return (
    <div
      style={{
        backgroundColor: "var(--qc-bg)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ENCABEZADO */}
      <Header />

      <Container className="flex-grow-1 py-5 text-center" style={{ color: "var(--qc-text)" }}>
        <h3 style={{ color: "var(--qc-highlight)" }}>Gestión de Usuarios</h3>
        <p style={{ color: "var(--qc-text-muted)" }}>
          Aquí podés crear, editar o eliminar cuentas de acceso al sistema Quantum.
        </p>

        {/* ERROR GLOBAL */}
        {errorGlobal && (
          <Alert variant="danger" className="mt-3 text-center">
            {errorGlobal}
          </Alert>
        )}

        {/* BOTÓN NUEVO USUARIO */}
        <div className="d-flex justify-content-end mb-3">
          <Button
            style={{
              backgroundColor: "transparent",
              border: "1px solid var(--qc-highlight)",
              color: "var(--qc-highlight)",
              borderRadius: "20px",
            }}
            onClick={() => {
              setUsuarioEdit(null);
              setShowModal(true);
            }}
          >
            + Nuevo Usuario
          </Button>
        </div>

        {/* TABLA DE USUARIOS */}
        <Table
          bordered
          hover
          responsive
          variant="dark"
          style={{
            backgroundColor: "rgba(5, 20, 20, 0.85)",
            borderColor: "var(--qc-accent)",
          }}
        >
          <thead>
            <tr style={{ color: "var(--qc-highlight)" }}>
              <th>ID</th>
              <th>Usuario</th>
              <th>Email</th>
              <th>Rol</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length > 0 ? (
              usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.role_name || "—"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ color: "var(--qc-text-muted)" }}>
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Container>

      {/* MODAL DE FORMULARIO */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header
          closeButton
          style={{
            background: "rgba(10,15,15,0.9)",
            borderBottom: "1px solid var(--qc-accent)",
          }}
        >
          <Modal.Title style={{ color: "var(--qc-highlight)" }}>
            {usuarioEdit ? "Editar Usuario" : "Nuevo Usuario"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body
          style={{
            background: "rgba(5,10,10,0.9)",
            fontFamily: "system-ui, Arial, sans-serif",
            textTransform: "none",
          }}
        >
          <UsuarioForm
            usuario={usuarioEdit}
            onSaved={() => {
              setShowModal(false);
              fetchUsuarios();
            }}
            onCancel={() => setShowModal(false)}
          />
        </Modal.Body>
      </Modal>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
