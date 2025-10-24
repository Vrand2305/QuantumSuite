import React, { useState } from "react";
import { Form, Button } from "react-bootstrap";
import api from "../../api/api";
import "../../Styles/ResetPasswordForm.css";

export default function ResetPasswordForm({ userId, onClose, onSuccess }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [focus1, setFocus1] = useState(false);
  const [focus2, setFocus2] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("q_token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8 || !/[A-Z]/.test(password)) {
      setError("La contraseña debe tener al menos 8 caracteres y una mayúscula");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      setSaving(true);
      await api.put(`/users/${userId}/reset-password`, { password }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onSuccess?.("Contraseña restablecida correctamente");
    } catch (err) {
      console.error("Reset password error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Error al procesar la solicitud");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="reset-password-form">
      <h5 className="rp-title">Restablecer contraseña</h5>

      {/* Campo 1 */}
      <div className={`rp-group ${focus1 ? "is-focused" : ""}`}>
        <Form.Label>Nueva contraseña</Form.Label>
        <div className="rp-input-wrap">
          <Form.Control
            type={show1 ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocus1(true)}
            onBlur={() => setFocus1(false)}
            placeholder="••••••••"
            required
          />
          {focus1 && (
            <button
              type="button"
              className={`rp-eye ${show1 ? "active" : ""}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShow1((v) => !v)}
              aria-label={show1 ? "Ocultar contraseña" : "Mostrar contraseña"}
              title={show1 ? "Ocultar" : "Mostrar"}
            >
                {/* ojo abierto */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                className="eye"
                viewBox="0 0 16 16"
                >
                <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5S1 8 1 8z"
                />
                <circle
                    cx="8"
                    cy="8"
                    r="2.5"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="0.5"
                />
                </svg>

                {/* ojo tachado */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                className="eye-slash"
                viewBox="0 0 16 16"
                >
                <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5S1 8 1 8z"
                />
                <circle
                    cx="8"
                    cy="8"
                    r="2.5"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="0.5"
                />
                <line
                    x1="2"
                    y1="14"
                    x2="14"
                    y2="2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
                </svg>

            </button>
          )}
        </div>
      </div>

      {/* Campo 2 */}
      <div className={`rp-group ${focus2 ? "is-focused" : ""}`}>
        <Form.Label>Confirmar contraseña</Form.Label>
        <div className="rp-input-wrap">
          <Form.Control
            type={show2 ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onFocus={() => setFocus2(true)}
            onBlur={() => setFocus2(false)}
            placeholder="••••••••"
            required
          />
          {focus2 && (
            <button
              type="button"
              className={`rp-eye ${show2 ? "active" : ""}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShow2((v) => !v)}
              aria-label={show2 ? "Ocultar contraseña" : "Mostrar contraseña"}
              title={show2 ? "Ocultar" : "Mostrar"}
            >
            {/* ojo abierto */}
            <svg
            xmlns="http://www.w3.org/2000/svg"
            className="eye"
            viewBox="0 0 16 16"
            >
            <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5S1 8 1 8z"
            />
            <circle
                cx="8"
                cy="8"
                r="2.5"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0.5"
            />
            </svg>

            {/* ojo tachado */}
            <svg
            xmlns="http://www.w3.org/2000/svg"
            className="eye-slash"
            viewBox="0 0 16 16"
            >
            <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5S1 8 1 8z"
            />
            <circle
                cx="8"
                cy="8"
                r="2.5"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0.5"
            />
            <line
                x1="2"
                y1="14"
                x2="14"
                y2="2"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            </svg>

            </button>
          )}
        </div>
      </div>

      {error && <p className="rp-error">{error}</p>}

      <div className="d-flex justify-content-end mt-3">
        <Button variant="secondary" onClick={onClose} className="me-2" disabled={saving}>
          Cancelar
        </Button>
        <Button
          style={{ background: "var(--qc-accent)", border: "none" }}
          type="submit"
          disabled={saving}
        >
          {saving ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </Form>
  );
}
