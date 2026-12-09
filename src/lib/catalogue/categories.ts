import type { Category } from "./types";

export const categories: Category[] = [
  {
    slug: "helmets",
    image: { src: "/images/categories/category-helmets.webp", alt: "A selection of full-face and open-face motorcycle helmets on a shelf" },
    name: "Helmets",
    navigationLabel: "Helmets",
    description: "Full-face, open-face, flip-up helmets and visors.",
    subcategories: ["Full face", "Open face", "Flip-up", "Visors & spares"],
  },
  {
    slug: "riding-gear",
    image: { src: "/images/categories/category-riding.webp", alt: "Motorcycle jacket, rainwear and riding gloves" },
    name: "Riding gear",
    navigationLabel: "Riding gear",
    description: "Gloves, jackets and essentials for the road.",
    subcategories: ["Gloves", "Jackets", "Rainwear", "Face coverings"],
  },
  {
    slug: "bike-accessories",
    image: { src: "/images/categories/category-accessories.webp", alt: "Motorcycle mirrors, phone mount, grips and lock" },
    name: "Bike accessories",
    navigationLabel: "Accessories",
    description: "Mirrors, mounts, grips and everyday upgrades.",
    subcategories: ["Mirrors", "Phone mounts", "Grips", "Covers", "Locks"],
  },
  {
    slug: "care-maintenance",
    image: { src: "/images/categories/category-care.webp", alt: "Motorcycle cleaning products, cloths and brushes" },
    name: "Care & maintenance",
    navigationLabel: "Care & maintenance",
    description: "Cleaning products, lubricants and bike care.",
    subcategories: ["Cleaning", "Lubricants", "Maintenance accessories"],
  },
];
