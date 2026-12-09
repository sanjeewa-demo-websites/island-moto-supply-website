import type { StoreDetails } from "./storefront-types";

export const store: StoreDetails = {
  name: "Island Moto Supply",
  location: "Nugegoda, Sri Lanka",
  hours: [
    { days: "Monday – Saturday", time: "9:00 am – 6:30 pm" },
    { days: "Sunday", time: "9:00 am – 1:00 pm" },
  ],
  delivery: "Islandwide delivery",
  pickup: "Store pickup",
  image: {
    src: "/images/store-interior.webp",
    alt: "Illustrative motorcycle accessory shop with helmets and riding gear on display",
  },
};
