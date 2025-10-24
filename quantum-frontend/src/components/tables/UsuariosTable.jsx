import React from "react";
import "../../Styles/UsuariosTable.css";

export default function UsuariosTable({
  usuarios,
  onEdit,
  onDelete,
  onAdd,
  onResetPassword, // ✅ prop recibida
}) {
  return (
    <div className="usuarios-table-container">
      <div className="usuarios-table-header">
        <h4>Usuarios del Sistema</h4>
        <button
          type="button"
          className="btn-add"
          onClick={() => onAdd && onAdd()}
        >
          + Nuevo Usuario
        </button>
      </div>

      <table className="usuarios-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Acciones</th>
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
                <td>
                  <button className="btn-edit" onClick={() => onEdit(u)}>
                    Editar
                  </button>
                  <button
                    className="btn-reset"
                    onClick={() => onResetPassword && onResetPassword(u.id)}
                  >
                    Restablecer
                  </button>
                  <button className="btn-delete" onClick={() => onDelete(u.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="empty">
                No hay usuarios registrados
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
