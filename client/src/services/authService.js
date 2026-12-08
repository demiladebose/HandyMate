import api from "./api";

export const registerRequest = async (data) => {
  const res = await api.post("/auth/register", data);
  return res.data;
};

export const loginRequest = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
};

export const getMeRequest = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

export const forgotPasswordRequest = async (email) =>
  (await api.post("/auth/forgot-password", { email })).data;

export const resetPasswordRequest = async (token, password) =>
  (await api.post("/auth/reset-password", { token, password })).data;

export const changePasswordRequest = async (currentPassword, newPassword) =>
  (await api.put("/users/me/password", { currentPassword, newPassword })).data;
