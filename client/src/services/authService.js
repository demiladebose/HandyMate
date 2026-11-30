import api from "./api";

export const registerRequest = async (data) => {
  const res = await api.post("/auth/register", data);
  return res.data; // { message, token, user }
};

export const loginRequest = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data; // { message, token, user }
};

export const getMeRequest = async () => {
  const res = await api.get("/auth/me");
  return res.data; // { user }
};
