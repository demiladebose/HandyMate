import api from "./api";

export const getMyProfileRequest = async () =>
  (await api.get("/providers/me")).data;
export const createProfileRequest = async (data) =>
  (await api.post("/providers/profile", data)).data;
export const updateProfileRequest = async (data) =>
  (await api.put("/providers/me", data)).data;
export const getProvidersRequest = async (params) =>
  (await api.get("/providers", { params })).data;
export const getProviderRequest = async (id) =>
  (await api.get(`/providers/${id}`)).data;
