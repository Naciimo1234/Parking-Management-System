import axios from "axios";

const API = "https://localhost:7292/api/User";

export const LoginUser = (user) => {
  return axios.post(`${API}/login`, user);
};