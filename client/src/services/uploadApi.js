import api from "./api";

export const uploadProfileImageRequest = async (file) => {
  const fd = new FormData();
  fd.append("image", file);
  return (await api.put("/users/me/profile-image", fd)).data;
};

export const uploadServiceImagesRequest = async (serviceId, files) => {
  const fd = new FormData();
  files.forEach((f) => fd.append("images", f));
  return (await api.post(`/services/${serviceId}/images`, fd)).data;
};

export const removeServiceImageRequest = async (serviceId, url) =>
  (await api.delete(`/services/${serviceId}/images`, { data: { url } })).data;
