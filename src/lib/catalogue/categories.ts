import type { Category } from "./types";

export const categories: Category[] = [
  {
    slug: "helmets",
    name: "Helmets",
    navigationLabel: "Helmets",
    description: "Full-face, open-face, flip-up helmets and visors.",
    subcategories: ["Full face", "Open face", "Flip-up", "Visors & spares"],
  },
  {
    slug: "riding-gear",
    name: "Riding gear",
    navigationLabel: "Riding gear",
    description: "Gloves, jackets and essentials for the road.",
    subcategories: ["Gloves", "Jackets", "Rainwear", "Face coverings"],
  },
  {
    slug: "bike-accessories",
    name: "Bike accessories",
    navigationLabel: "Accessories",
    description: "Mirrors, mounts, grips and everyday upgrades.",
    subcategories: ["Mirrors", "Phone mounts", "Grips", "Covers", "Locks"],
  },
  {
    slug: "care-maintenance",
    name: "Care & maintenance",
    navigationLabel: "Care & maintenance",
    description: "Cleaning products, lubricants and bike care.",
    subcategories: ["Cleaning", "Lubricants", "Maintenance accessories"],
  },
];
