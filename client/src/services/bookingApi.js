import api from "./api";

export const createBookingRequest = async (data) =>
  (await api.post("/bookings", data)).data;

export const getBookingsRequest = async (params) =>
  (await api.get("/bookings", { params })).data;

export const getBookingRequest = async (id) =>
  (await api.get(`/bookings/${id}`)).data;

export const bookingActionRequest = async (id, action, payload = {}) =>
  (await api.put(`/bookings/${id}/${action}`, payload)).data;
