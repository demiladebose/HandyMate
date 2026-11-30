export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export const pricingLabel = {
  fixed: "",
  hourly: "/hr",
  per_item: "/item",
  negotiable: " (negotiable)",
};
