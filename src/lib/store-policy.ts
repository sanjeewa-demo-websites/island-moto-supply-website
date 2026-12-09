import type { DeliveryPolicy, ExchangePolicy } from "./storefront-types";

// Sample business settings. Replace with the merchant's approved policy and contact channels at launch.
export const deliveryPolicy: DeliveryPolicy = {
  localDistricts: ["Colombo", "Gampaha"],
  localFeeLkr: 350,
  otherFeeLkr: 550,
  pickupFeeLkr: 0,
  localEstimate: "1–2 working days",
  otherEstimate: "2–5 working days",
};

export const exchangePolicy: ExchangePolicy = {
  requestWindowDays: 7,
};
