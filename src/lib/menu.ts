export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Breakfast" | "Lunch" | "Bakes" | "Coffee";
  photo?: string;
  counted?: boolean;
  allergens?: string[];
  options?: string[];
};

export const menu: MenuItem[] = [
  { id: "blueberry-pancakes", name: "Blueberry pancakes", description: "Maple, oat yoghurt, lemon zest", price: 1050, category: "Breakfast" },
  { id: "avocado-toast", name: "Avocado toast", description: "Sourdough, chilli, lime, toasted seeds", price: 950, category: "Breakfast" },
  { id: "sprig-fry-up", name: "The Sprig fry up", description: "Tofu scramble, beans, mushrooms, hash browns", price: 1300, category: "Breakfast" },
  { id: "rainbow-bowl", name: "Rainbow bowl", description: "Roast squash, chickpeas, red cabbage, tahini", price: 1150, category: "Lunch", photo: "rainbow-bowl.jpg" },
  { id: "smoked-carrot-reuben", name: "Smoked carrot reuben", description: "Rye, sauerkraut, Russian dressing", price: 1050, category: "Lunch" },
  { id: "soup-of-the-day", name: "Soup of the day", description: "With sourdough and olive oil", price: 700, category: "Lunch" },
  { id: "cardamom-bun", name: "Cardamom cinnamon bun", description: "Soft bun with a little cardamom and glaze", price: 360, category: "Bakes", photo: "cinnamon-bun.jpg", counted: true },
  { id: "lemon-loaf", name: "Lemon and poppy seed loaf", description: "A sunny slice from this morning", price: 380, category: "Bakes", photo: "loaf.jpg", counted: true },
  { id: "hazelnut-brownie", name: "Chocolate and hazelnut brownie", description: "Deep chocolate with toasted hazelnuts", price: 350, category: "Bakes", photo: "brownie.jpg", counted: true, allergens: ["Nuts"] },
  { id: "fruit-galette", name: "Seasonal fruit galette", description: "Fruit baked in a crisp pastry", price: 420, category: "Bakes", photo: "galette.jpg", counted: true },
  { id: "flat-white", name: "Flat white", description: "Small Batch coffee with your choice of milk", price: 340, category: "Coffee", options: ["Oat", "Soya", "Almond"] },
  { id: "oat-latte", name: "Oat latte", description: "Small Batch coffee and oat milk", price: 360, category: "Coffee" },
  { id: "batch-brew", name: "Batch brew", description: "Freshly brewed Small Batch coffee", price: 280, category: "Coffee" },
  { id: "iced-matcha", name: "Iced matcha", description: "Bright green matcha over ice", price: 420, category: "Coffee", options: ["Oat", "Soya", "Almond"] },
  { id: "orange-juice", name: "Fresh orange juice", description: "Freshly squeezed each morning", price: 390, category: "Coffee" },
];

export const counterItems = [
  { id: "lemon-loaf", name: "Lemon and poppy seed loaf", price: 380, photo: "loaf.jpg", stock: 16, alt: "A lemon and poppy seed loaf sliced on a plate" },
  { id: "rainbow-bowl", name: "Rainbow roast squash bowl", price: 1150, photo: "rainbow-bowl.jpg", stock: null, alt: "A colourful bowl of roast squash, chickpeas and tahini" },
  { id: "cardamom-bun", name: "Cardamom cinnamon bun", price: 360, photo: "cinnamon-bun.jpg", stock: 18, alt: "A glazed cardamom cinnamon bun" },
  { id: "hazelnut-brownie", name: "Chocolate and hazelnut brownie", price: 350, photo: "brownie.jpg", stock: 14, alt: "A chocolate brownie with hazelnuts" },
  { id: "fruit-galette", name: "Seasonal fruit galette", price: 420, photo: "galette.jpg", stock: 10, alt: "A seasonal fruit galette on a plate" },
] as const;

export const menuCategories = ["Breakfast", "Lunch", "Bakes"] as const;
export const drinks = menu.filter((item) => item.category === "Coffee");

export function money(pence: number, alwaysCents = false) {
  const pounds = Math.floor(pence / 100);
  const rest = pence % 100;
  return `£${pounds}${alwaysCents || rest ? `.${String(rest).padStart(2, "0")}` : ""}`;
}
