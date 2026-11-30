import api from "./api";

export const getCategoriesRequest = async () =>
  (await api.get("/categories")).data;

export const getServicesRequest = async (params) =>
  (await api.get("/services", { params })).data;

export const getServiceRequest = async (id) =>
  (await api.get(`/services/${id}`)).data;

export const getMyServicesRequest = async () =>
  (await api.get("/services/mine")).data;

export const createServiceRequest = async (data) =>
  (await api.post("/services", data)).data;

export const updateServiceRequest = async (id, data) =>
  (await api.put(`/services/${id}`, data)).data;

export const toggleServiceStatusRequest = async (id, isActive) =>
  (await api.put(`/services/${id}/status`, { isActive })).data;

export const deleteServiceRequest = async (id) =>
  (await api.delete(`/services/${id}`)).data;
