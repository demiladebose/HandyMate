import api from "./api";

export const createReviewRequest = async (data) =>
  (await api.post("/reviews", data)).data;

export const getProviderReviewsRequest = async (userId) =>
  (await api.get(`/reviews/provider/${userId}`)).data;

export const getBookingReviewRequest = async (bookingId) =>
  (await api.get(`/reviews/booking/${bookingId}`)).data;
