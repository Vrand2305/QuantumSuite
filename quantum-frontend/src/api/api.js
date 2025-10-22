import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000", // luego se cambia al dominio en internet
  timeout: 15000,
});

export default api;
