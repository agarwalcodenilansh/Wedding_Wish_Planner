export interface GoalTemplate {
  key: string;
  chipLabel: string;
  title: string;
  description: string;
  type: "contribution" | "item" | "open";
  targetAmount: number | null;
  image: string;
}

export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    key: "honeymoon",
    chipLabel: "Honeymoon",
    title: "Honeymoon in Bali",
    description:
      "Help us unwind after the wedding festivities with a peaceful week by the ocean and rice terraces.",
    type: "contribution",
    targetAmount: 150000,
    image: "/images/goal-honeymoon.jpg",
  },
  {
    key: "first-home",
    chipLabel: "First home",
    title: "Our First Home Fund",
    description:
      "We’re saving step by step toward a sunlit home of our own where friends and family are always welcome.",
    type: "contribution",
    targetAmount: 300000,
    image: "/images/goal-home.jpg",
  },
  {
    key: "furniture",
    chipLabel: "Furniture",
    title: "Furnishing Our First Home",
    description:
      "From a cozy sofa for Sunday chai to bookshelves for our growing collection — every blessing helps.",
    type: "open",
    targetAmount: null,
    image: "/images/goal-home.jpg",
  },
  {
    key: "coffee-machine",
    chipLabel: "Coffee machine",
    title: "Morning Espresso Machine",
    description:
      "A single physical gift for slow Sunday mornings and endless cups of coffee together.",
    type: "item",
    targetAmount: null,
    image: "/images/goal-coffee.jpg",
  },
  {
    key: "experience",
    chipLabel: "Experience",
    title: "First Anniversary Dinner",
    description:
      "A special candlelight tasting dinner to celebrate one year of marriage and remember this day.",
    type: "contribution",
    targetAmount: 15000,
    image: "/images/goal-dining.jpg",
  },
  {
    key: "cookware",
    chipLabel: "Kitchen heirloom",
    title: "Cast-Iron & Brass Cookware Set",
    description:
      "Long-lasting kitchen pieces we’ll use to host family dinners for decades to come.",
    type: "item",
    targetAmount: null,
    image: "/images/goal-cookware.jpg",
  },
  {
    key: "custom",
    chipLabel: "Custom",
    title: "",
    description: "",
    type: "contribution",
    targetAmount: 25000,
    image: "",
  },
];

export const IMAGE_PRESETS = [
  { label: "Couple Portrait", url: "/images/couple-cover.jpg" },
  { label: "Bali Honeymoon", url: "/images/goal-honeymoon.jpg" },
  { label: "Sunlit Living Room", url: "/images/goal-home.jpg" },
  { label: "Espresso Machine", url: "/images/goal-coffee.jpg" },
  { label: "Candlelight Dining", url: "/images/goal-dining.jpg" },
  { label: "Artisan Cookware", url: "/images/goal-cookware.jpg" },
];

export const QUICK_AMOUNTS = [1100, 2100, 5100, 11000];
