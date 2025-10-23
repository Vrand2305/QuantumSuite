import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Header.css";
import logo from "../../assets/logo-quantum.png";

export default function Header() {
  const navigate = useNavigate();

  return (
    <header className="qc-header">
      <div className="qc-logo-container" onClick={() => navigate("/")}>
        <img src={logo} alt="Quantum Logo" className="qc-logo" />
      </div>

      <nav className="qc-nav">
        <button className="button" onClick={() => navigate("/usuarios")}>
          <span className="text">Usuarios</span>
          <span className="a t"></span>
          <span className="a r"></span>
          <span className="a b"></span>
          <span className="a l"></span>
          <span className="backdrop"></span>
        </button>
      </nav>
      
    </header>
  );
}
