import React, { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { Container, Modal, Alert } from "react-bootstrap";
import api from "../../api/api";
import UsuarioForm from "../../components/forms/UsuarioForm";
import UsuariosTable from "../../components/tables/UsuariosTable";
import PopupQuantum from "../../components/common/PopupQuantum";
import ResetPasswordForm from "../../components/forms/ResetPasswordForm"; // ✅ IMPORTANTE

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [usuarioEdit, setUsuarioEdit] = useState(null);
  const [resetUserId, setResetUserId] = useState(null);
  const [errorGlobal, setErrorGlobal] = useState("");
  const [popup, setPopup] = useState({
    show: false,
    message: "",
    id: null,
    confirmMode: false,
    action: null,
  });

  // === Obtener usuarios desde el backend ===
  const fetchUsuarios = async () => {
    try {
      const token = localStorage.getItem("q_token");
      const res = await api.get("/users", {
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

  // === Cierre de sesión por inactividad o pestaña cerrada ===
  useEffect(() => {
    const INACTIVITY_LIMIT = 10 * 60 * 1000; // 10 minutos
    let timer;

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        handleLogout("Tu sesión ha expirado por inactividad.");
      }, INACTIVITY_LIMIT);
    };

    const handleLogout = (reason) => {
      localStorage.removeItem("q_token");
      alert(reason || "Sesión cerrada.");
      window.location.href = "/login"; // ajustá la ruta según tu login
    };

    const handleBeforeUnload = () => {
      localStorage.removeItem("q_token");
    };

    const events = ["mousemove", "keydown", "scroll", "click"];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    window.addEventListener("beforeunload", handleBeforeUnload);

    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // === Confirmar y eliminar usuario ===
  const handleDelete = (id) => {
    setPopup({
      show: true,
      message: "¿Deseás eliminar este usuario?",
      id,
      confirmMode: true,
      action: "delete",
    });
  };

  const confirmAction = async () => {
    const token = localStorage.getItem("q_token");

    try {
      if (popup.action === "reset") {
        await api.put(`/users/${popup.id}/reset-password`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPopup({
          show: true,
          message: "Contraseña restablecida correctamente",
          id: null,
          confirmMode: false,
          action: null,
        });
      } else {
        await api.delete(`/users/${popup.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPopup({
          show: true,
          message: "Usuario eliminado correctamente",
          id: null,
          confirmMode: false,
          action: null,
        });
        fetchUsuarios();
      }
    } catch (err) {
      console.error("Error en la acción:", err);
      setPopup({
        show: true,
        message: "Error al procesar la solicitud",
        id: null,
        confirmMode: false,
        action: null,
      });
    }
  };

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

      <Container
        className="flex-grow-1 py-5 text-center"
        style={{ color: "var(--qc-text)" }}
      >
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

        {/* TABLA */}
        <UsuariosTable
          usuarios={usuarios}
          onEdit={(u) => {
            setUsuarioEdit(u);
            setShowModal(true);
          }}
          onDelete={handleDelete}
          onResetPassword={(id) => setResetUserId(id)} // ✅ abre el modal
          onAdd={() => {
            setUsuarioEdit(null);
            setShowModal(true);
          }}
        />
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

      {/* MODAL RESTABLECER CONTRASEÑA */}
      <Modal
        show={!!resetUserId}
        onHide={() => setResetUserId(null)}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Body
          style={{
            background: "rgba(5,10,10,0.9)",
            fontFamily: "system-ui, Arial, sans-serif",
          }}
        >
          <ResetPasswordForm
            userId={resetUserId}
            onClose={() => setResetUserId(null)}
            onSuccess={(msg) => {
              setResetUserId(null);
              setPopup({ show: true, message: msg });
            }}
          />
        </Modal.Body>
      </Modal>

      {/* POPUP QUANTUM */}
      <PopupQuantum
        show={popup.show}
        message={popup.message}
        confirmMode={popup.confirmMode}
        onClose={() =>
          setPopup({
            show: false,
            message: "",
            id: null,
            confirmMode: false,
            action: null,
          })
        }
        onConfirm={confirmAction}
      />

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
