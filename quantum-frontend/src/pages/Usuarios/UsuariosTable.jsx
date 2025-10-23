import React from "react";
import { Table, Button } from "react-bootstrap";

export default function UsuariosTable({ usuarios, onEdit, onDelete }) {
  return (
    <Table striped bordered hover variant="dark">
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
        {usuarios.map((u) => (
          <tr key={u.id}>
            <td>{u.id}</td>
            <td>{u.username}</td>
            <td>{u.email}</td>
            <td>{u.role}</td>
            <td>
              <Button variant="warning" size="sm" onClick={() => onEdit(u)}>
                Editar
              </Button>{" "}
              <Button variant="danger" size="sm" onClick={() => onDelete(u.id)}>
                Eliminar
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
