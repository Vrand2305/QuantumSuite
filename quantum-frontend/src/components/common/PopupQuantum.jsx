import React from "react";
import "../../Styles/PopupQuantum.css";

export default function PopupQuantum({
  show,
  message,
  onClose,
  onConfirm,
  confirmMode = false,
}) {
  if (!show) return null;

  return (
    <div className="popup-overlay">
      <div className="popup-box">
        <p className="popup-message">{message}</p>

        {confirmMode ? (
          <div className="popup-buttons">
            <button className="popup-button cancel" onClick={onClose}>
              Cancelar
            </button>
            <button className="popup-button confirm" onClick={onConfirm}>
              Aceptar
            </button>
          </div>
        ) : (
          <button className="popup-button" onClick={onClose}>
            Aceptar
          </button>
        )}
      </div>
    </div>
  );
}
