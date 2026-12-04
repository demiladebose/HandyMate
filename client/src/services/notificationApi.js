import api from "./api";

export const getNotificationsRequest = async () =>
  (await api.get("/notifications")).data;

export const markReadRequest = async (id) =>
  (await api.put(`/notifications/${id}/read`)).data;

export const markAllReadRequest = async () =>
  (await api.put("/notifications/read-all")).data;
