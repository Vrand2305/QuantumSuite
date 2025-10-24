import React, { useEffect, useState } from "react";
import { Form, Button } from "react-bootstrap";
import api from "../../api/api";
import PopupQuantum from "../common/PopupQuantum";

export default function UsuarioForm({ usuario, onSaved, onCancel }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "user",
  });

  const [error, setError] = useState("");
  const [popup, setPopup] = useState({ show: false, message: "" });
  const token = localStorage.getItem("q_token");

  // si se recibe un usuario → modo edición
  useEffect(() => {
    if (usuario) {
      setForm({
        username: usuario.username,
        email: usuario.email,
        password: "",
        role: usuario.role_name || "user",
      });
    }
  }, [usuario]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // === VALIDACIONES FRONTEND ===
    if (!form.username.trim()) {
      setError("El nombre de usuario es obligatorio");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError("Debe ingresar un correo válido");
      return;
    }

    if (!usuario) {
      // solo validar contraseña si es nuevo
      const password = form.password;
      if (password.length < 8 || !/[A-Z]/.test(password)) {
        setError("La contraseña debe tener al menos 8 caracteres y una mayúscula");
        return;
      }
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };

      if (usuario) {
        // actualización
        await api.put(`/users/${usuario.id}`, form, { headers });
        setPopup({ show: true, message: "Usuario actualizado correctamente" });
        return;
      }

      // creación
      const res = await api.post("/auth/register", form, { headers });
      if (res.data.success) {
        setPopup({ show: true, message: "Usuario creado correctamente" });
        setForm({ username: "", email: "", password: "", role: "user" });
      } else {
        setError(res.data.error || "Error al registrar usuario");
      }
    } catch (err) {
      console.error("Error guardando usuario:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Error de conexión o de servidor");
    }
  };

  return (
    <>
      <Form
        onSubmit={handleSubmit}
        style={{
          fontFamily: "system-ui, Arial, sans-serif",
          textTransform: "none",
        }}
      >
        <Form.Group className="mb-3">
          <Form.Label>Nombre de usuario</Form.Label>
          <Form.Control
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="usuario123"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="correo@ejemplo.com"
            required
          />
        </Form.Group>

        {!usuario && (
          <Form.Group className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
            <Form.Text className="text-muted">
              Debe tener al menos 8 caracteres y una mayúscula.
            </Form.Text>
          </Form.Group>
        )}

        <Form.Group className="mb-3">
          <Form.Label>Rol</Form.Label>
          <Form.Select name="role" value={form.role} onChange={handleChange}>
            <option value="user">Usuario</option>
            <option value="admin">Administrador</option>
          </Form.Select>
        </Form.Group>

        {error && (
          <p
            style={{
              color: "#ff6b6b",
              textAlign: "center",
              fontSize: "0.9rem",
              marginBottom: "1rem",
            }}
          >
            {error}
          </p>
        )}

        <div className="d-flex justify-content-end mt-3">
          <Button variant="secondary" onClick={onCancel} className="me-2">
            Cancelar
          </Button>
          <Button
            style={{ backgroundColor: "var(--qc-accent)", border: "none" }}
            type="submit"
          >
            Guardar
          </Button>
        </div>
      </Form>

      {/* POPUP QUANTUM */}
      <PopupQuantum
        show={popup.show}
        message={popup.message}
        onClose={() => {
          setPopup({ show: false, message: "" });
          onSaved(); // cierra modal y refresca lista
        }}
      />
    </>
  );
}
