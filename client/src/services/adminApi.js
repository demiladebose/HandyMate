import api from "./api";

export const getAdminStats = async () =>
  (await api.get("/admin/dashboard")).data;

export const getAdminUsers = async (params) =>
  (await api.get("/admin/users", { params })).data;

export const setUserStatusRequest = async (id, isActive) =>
  (await api.put(`/admin/users/${id}/status`, { isActive })).data;

export const getAdminProviders = async () =>
  (await api.get("/admin/providers")).data;

export const setVerificationRequest = async (id, status) =>
  (await api.put(`/admin/providers/${id}/verification`, { status })).data;

export const getAdminBookings = async (params) =>
  (await api.get("/admin/bookings", { params })).data;

export const getAdminDisputes = async (params) =>
  (await api.get("/admin/disputes", { params })).data;

export const resolveDisputeRequest = async (id, data) =>
  (await api.put(`/admin/disputes/${id}/resolve`, data)).data;

export const dismissDisputeRequest = async (id, data) =>
  (await api.put(`/admin/disputes/${id}/dismiss`, data)).data;

export const getAdminCategories = async () =>
  (await api.get("/admin/categories")).data;

export const createCategoryRequest = async (data) =>
  (await api.post("/categories", data)).data;

export const updateCategoryRequest = async (id, data) =>
  (await api.put(`/categories/${id}`, data)).data;
