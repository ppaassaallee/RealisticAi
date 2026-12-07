export type Lang = "en" | "es";
export type Item = {
  id: string;
  en: string;
  es: string;
  category: string;
  cents: number;
  description: [string, string];
  ingredients: string[];
  allergens: string[];
  emoji: string;
};
export const toppings: Record<
  string,
  { en: string; es: string; cents: number }
> = {
  pickles: { en: "Pickles", es: "Pepinillos", cents: 0 },
  tomato: { en: "Tomato", es: "Tomate", cents: 0 },
  lettuce: { en: "Lettuce", es: "Lechuga", cents: 0 },
  onion: { en: "Onion", es: "Cebolla", cents: 0 },
  cheese: { en: "Cheese", es: "Queso", cents: 100 },
  bacon: { en: "Bacon", es: "Tocino", cents: 150 },
  avocado: { en: "Avocado", es: "Aguacate", cents: 150 },
  patty: { en: "Extra beef patty", es: "Carne extra", cents: 300 },
  mayo: { en: "Mayonnaise", es: "Mayonesa", cents: 0 },
  ketchup: { en: "Ketchup", es: "Kétchup", cents: 0 },
  mustard: { en: "Mustard", es: "Mostaza", cents: 0 },
  house: { en: "House sauce", es: "Salsa de la casa", cents: 50 },
  bbq: { en: "BBQ sauce", es: "Salsa BBQ", cents: 50 },
  ranch: { en: "Ranch", es: "Ranch", cents: 50 },
  hot: { en: "Hot sauce", es: "Salsa picante", cents: 50 },
};
export const menu: Item[] = [
  {
    id: "classic",
    en: "Classic Smash",
    es: "Smash Clásica",
    category: "burgers",
    cents: 795,
    description: [
      "Seared beef, cheese, fresh crunch & house sauce.",
      "Carne a la plancha, queso, vegetales y salsa de la casa.",
    ],
    ingredients: ["cheese", "pickles", "tomato", "lettuce", "onion", "house"],
    allergens: ["wheat", "milk", "egg", "soy", "sesame"],
    emoji: "🍔",
  },
  {
    id: "double",
    en: "Double Smash",
    es: "Doble Smash",
    category: "burgers",
    cents: 1095,
    description: [
      "Two beef patties. Twice the cheese.",
      "Doble carne y doble queso.",
    ],
    ingredients: ["cheese", "pickles", "onion", "house"],
    allergens: ["wheat", "milk", "egg", "soy", "sesame"],
    emoji: "🍔",
  },
  {
    id: "bacon",
    en: "Smoky Bacon",
    es: "Bacon Ahumada",
    category: "burgers",
    cents: 1045,
    description: [
      "Beef, smoky bacon, cheddar & BBQ.",
      "Carne, tocino, cheddar y BBQ.",
    ],
    ingredients: ["bacon", "cheese", "onion", "bbq"],
    allergens: ["wheat", "milk", "soy", "sesame"],
    emoji: "🍔",
  },
  {
    id: "garden",
    en: "Garden Burger",
    es: "Burger del Huerto",
    category: "burgers",
    cents: 895,
    description: [
      "Vegetable patty, avocado & crisp greens.",
      "Torta vegetal, aguacate y vegetales frescos.",
    ],
    ingredients: ["avocado", "tomato", "lettuce", "onion", "mayo"],
    allergens: ["wheat", "egg", "soy", "sesame"],
    emoji: "🥑",
  },
  {
    id: "crispy",
    en: "Golden Crispy",
    es: "Pollo Crispy",
    category: "chicken",
    cents: 845,
    description: [
      "Crispy chicken, pickles, lettuce & mayo.",
      "Pollo crujiente, pepinillos, lechuga y mayonesa.",
    ],
    ingredients: ["pickles", "lettuce", "mayo"],
    allergens: ["wheat", "milk", "egg", "soy", "sesame"],
    emoji: "🍔",
  },
  {
    id: "spicy",
    en: "Hot Honey Chicken",
    es: "Pollo Hot Honey",
    category: "chicken",
    cents: 945,
    description: [
      "Crispy chicken, hot honey & fresh slaw.",
      "Pollo crujiente, miel picante y ensalada de repollo.",
    ],
    ingredients: ["pickles", "hot", "mayo"],
    allergens: ["wheat", "milk", "egg", "soy", "sesame"],
    emoji: "🌶️",
  },
  {
    id: "grilled",
    en: "Grilled Chicken",
    es: "Pollo a la Parrilla",
    category: "chicken",
    cents: 895,
    description: [
      "Grilled chicken, tomato, lettuce & avocado.",
      "Pollo a la parrilla, tomate, lechuga y aguacate.",
    ],
    ingredients: ["tomato", "lettuce", "avocado", "mayo"],
    allergens: ["wheat", "egg", "soy", "sesame"],
    emoji: "🥪",
  },
  {
    id: "tenders3",
    en: "3 Golden Tenders",
    es: "3 Tenders Dorados",
    category: "tenders",
    cents: 695,
    description: [
      "Three crispy chicken strips with house dip.",
      "Tres tiras de pollo crujiente con salsa de la casa.",
    ],
    ingredients: ["house"],
    allergens: ["wheat", "milk", "egg", "soy"],
    emoji: "🍗",
  },
  {
    id: "tenders5",
    en: "5 Golden Tenders",
    es: "5 Tenders Dorados",
    category: "tenders",
    cents: 995,
    description: [
      "Five crispy strips, made for dipping.",
      "Cinco tiras crujientes para disfrutar con salsa.",
    ],
    ingredients: ["house"],
    allergens: ["wheat", "milk", "egg", "soy"],
    emoji: "🍗",
  },
  {
    id: "family",
    en: "Family Crunch Box",
    es: "Caja Familiar Crunch",
    category: "tenders",
    cents: 2695,
    description: [
      "12 tenders, two regular fries, four house dips. Drinks separate.",
      "12 tenders, dos papas regulares y cuatro salsas. Bebidas aparte.",
    ],
    ingredients: ["house"],
    allergens: ["wheat", "milk", "egg", "soy"],
    emoji: "🍗",
  },
  {
    id: "kids",
    en: "Little Crunch Meal",
    es: "Menú Peque Crunch",
    category: "kids",
    cents: 695,
    description: [
      "Two tenders, small fries & bottled water.",
      "Dos tenders, papas pequeñas y agua embotellada.",
    ],
    ingredients: [],
    allergens: ["wheat", "milk", "egg", "soy"],
    emoji: "🍱",
  },
  {
    id: "fries",
    en: "Golden Fries",
    es: "Papas Doradas",
    category: "sides",
    cents: 295,
    description: [
      "Regular crispy fries, lightly salted.",
      "Papas regulares crujientes con sal.",
    ],
    ingredients: [],
    allergens: [],
    emoji: "🍟",
  },
  {
    id: "loaded",
    en: "Loaded Fries",
    es: "Papas con Todo",
    category: "sides",
    cents: 495,
    description: [
      "Fries, cheese, bacon & house sauce.",
      "Papas con queso, tocino y salsa de la casa.",
    ],
    ingredients: ["cheese", "bacon", "house"],
    allergens: ["milk", "egg", "soy"],
    emoji: "🍟",
  },
  {
    id: "rings",
    en: "Onion Rings",
    es: "Aros de Cebolla",
    category: "sides",
    cents: 395,
    description: [
      "Golden battered onion rings.",
      "Aros de cebolla empanizados.",
    ],
    ingredients: [],
    allergens: ["wheat", "milk"],
    emoji: "🧅",
  },
  {
    id: "slaw",
    en: "Fresh Slaw",
    es: "Ensalada de Repollo",
    category: "sides",
    cents: 245,
    description: [
      "Cabbage, carrot & creamy dressing.",
      "Repollo, zanahoria y aderezo cremoso.",
    ],
    ingredients: [],
    allergens: ["egg"],
    emoji: "🥗",
  },
  ...[
    ["cola", "Cola", "Cola", 245],
    ["zero", "Cola Zero", "Cola Zero", 245],
    ["lemonade", "Fresh Lemonade", "Limonada", 295],
    ["tea", "Iced Tea", "Té Frío", 245],
    ["water", "Bottled Water", "Agua Embotellada", 195],
    ["shake", "Vanilla Shake", "Malteada de Vainilla", 445],
  ].map(
    ([id, en, es, cents]) =>
      ({
        id,
        en,
        es,
        cents,
        category: "drinks",
        description: ["Regular size.", "Tamaño regular."],
        ingredients: [],
        allergens: id === "shake" ? ["milk"] : [],
        emoji: id === "shake" ? "🥤" : "🥤",
      }) as Item,
  ),
  {
    id: "brownie",
    en: "Chocolate Brownie",
    es: "Brownie de Chocolate",
    category: "dessert",
    cents: 345,
    description: [
      "Rich chocolate. A sweet finish.",
      "Chocolate intenso para terminar.",
    ],
    ingredients: [],
    allergens: ["wheat", "milk", "egg", "soy"],
    emoji: "🍫",
  },
];
export const categories = [
  ["all", "All favorites", "Favoritos"],
  ["burgers", "Burgers", "Hamburguesas"],
  ["chicken", "Chicken", "Pollo"],
  ["tenders", "Tenders", "Tenders"],
  ["kids", "Kids", "Infantil"],
  ["sides", "Sides", "Complementos"],
  ["drinks", "Drinks", "Bebidas"],
  ["dessert", "Dessert", "Postres"],
];
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
export const canCombo = (item: Item) =>
  ["burgers", "chicken", "tenders"].includes(item.category) &&
  item.id !== "family";
export const comboDrinks = ["cola", "zero", "lemonade", "tea", "water"];
export type Line = {
  id: string;
  itemId: string;
  quantity: number;
  remove: string[];
  extra: string[];
  plain: boolean;
  combo: boolean;
  drink: string;
  large: boolean;
  ice: "regular" | "light" | "none";
  salt: "regular" | "none";
  sauceSide: boolean;
};
export function unitPrice(line: Line) {
  const item = menu.find((i) => i.id === line.itemId)!;
  return (
    item.cents +
    line.extra.reduce((n, k) => n + toppings[k].cents, 0) +
    (line.combo ? 395 : 0) +
    (line.large ? 100 : 0)
  );
}
export const knowledge = {
  brand:
    "Brasa & Bun — an original OneSource restaurant concept, not affiliated with Pikos or KFC. USD sample menu; displayed prices include illustrative tax. No service charge, tip or delivery fee.",
  ordering:
    "Dine in or takeaway. Every line can have its own modifiers. Plain means protein and bun only: remove cheese, vegetables and sauces unless explicitly added back. For tenders, plain means no dip. No onions does not remove pickles. Extra toppings apply once per unit; extra patty means beef and only applies to beef burgers. No substitutions silently. Different preparations need separate lines.",
  combos:
    "Eligible burgers, chicken sandwiches and 3/5 tenders: add regular fries and one regular cola, zero cola, lemonade, iced tea or bottled water for $3.95. Large combo adds $1 for larger fries and fountain drink; bottled water cannot be enlarged. A shake is not an included combo drink. Family box already includes two fries; kids meal includes small fries and water. No duplicate automatic combos.",
  language:
    "English and Spanish, including mixed language, informal speech and corrections. Pickles/pepinillos/pepinillos encurtidos; onion/cebolla; lettuce/lechuga; tomato/tomate; plain/sencilla/solo pan y carne/sin nada; no/sin; extra/doble; drink/bebida/refresco/gaseosa; fries/papas/patatas; takeaway/para llevar; dine in/para comer aquí. Clarify 'plain' if they also requested cheese. Never claim to understand everything: ask a short question when uncertain.",
  service:
    "Offer fries or a drink once, after the main order. Never add paid items without agreement. Repeat quantity, product, modifiers, combo and price. Corrections replace prior choices rather than adding another order. Ask only for missing details. No mandatory customer name, phone or payment details. Screen checkout creates a demo ticket, not a real kitchen order or charge.",
  allergens:
    "Ingredient and allergen labels are illustrative, not a certified recipe or supplier declaration. Shared fryer and preparation surfaces can cause cross-contact. Never guarantee allergy-safe, gluten-free, dairy-free, vegan, halal or kosher. Removing a topping does not prove an allergen is absent. With an allergy, pause checkout and request staff review. No invented calories or nutritional claims. Garden burger contains egg in mayo and is not presented as vegan.",
  availability:
    "All listed items are demonstration offerings, not actual inventory. Do not invent ingredients, substitutions, discounts, opening hours, delivery coverage, loyalty rewards or preparation times. No real POS, payment processor or kitchen integration is connected.",
  voice:
    "Lucía is an adult Guatemalan virtual restaurant host. Warm, natural conversational delivery, short phrases, one question per turn. Mirror the customer's language, switch smoothly on request, avoid exaggerated accents or robotic enumerations. Let guests finish multi-item orders, allow interruption and keep the cart synchronized through tools. Do not read disclaimers repeatedly; explain demo status once at checkout and material allergy limitations when relevant.",
};
