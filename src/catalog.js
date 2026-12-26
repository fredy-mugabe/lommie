/* ============================================================
   THE PRODUCT LIST — names, prices (US dollars), photos and sizes.
   The shop shows these, and the server charges these prices,
   so a price changed here changes everywhere.
   "was" is the old price: when it is set, the product shows a "Sale" badge.
   ============================================================ */

export const CASHTAG = "$ChanceByiringiro1";   // the Cash App account that receives payments
// the Zelle account that receives payments; public/images/zelle-qr.svg holds the same name and number
export const ZELLE = { name: "CHANCE", phone: "602-818-8302", qr: "images/zelle-qr.svg" };
// the ways to pay: "app" is where the money arrives, "to" is who receives it
export const PAY = {
  cash: { app: "Cash App", to: CASHTAG },
  zelle: { app: "Zelle", to: `${ZELLE.name} (${ZELLE.phone})` },
};
export const payBy = method => PAY[Object.hasOwn(PAY, method || "") ? method : "cash"];
export const SHIPPING_USD = 0;                 // flat shipping fee added at checkout (0 = included in the price)

export const PRODUCTS = [
  // faith tees always come first
  { id: "tee-cross-black", wide: true, cat: "tee", name: "Cross Chain Tee", colour: "Black", price: 50, imgs: ["images/tee-cross-black.jpg"], isNew: true,
    desc: ["Heavyweight washed cotton", "Studded LOMMIE cross chain print on the front", "Distressed rips on the sleeves and hem", "Oversized boxy fit"] },
  { id: "tee-cross-white", wide: true, cat: "tee", name: "Cross Chain Tee", colour: "White", price: 50, imgs: ["images/tee-cross-white.jpg"], isNew: true,
    desc: ["Heavyweight cotton with a grey acid wash", "Studded LOMMIE cross chain print on the front", "Distressed rips on the sleeves and hem", "Oversized boxy fit"] },
  { id: "tee-walk-black", fill: true, cat: "tee", name: "Walk With You Tee",        colour: "Black", price: 40, imgs: ["images/tee-walk-black.jpg"], isNew: true },
  { id: "tee-walk-white", fill: true, cat: "tee", name: "Walk With You Tee",        colour: "White", price: 40, imgs: ["images/tee-walk-white.jpg"], isNew: true },
  { id: "tee-arch-red", wide: true, desc: ["Heavyweight washed cotton", "Arched LOMMIE varsity letters across the chest", "Thick ribbed collar, dropped shoulders", "Oversized boxy fit"], cat: "logotee", name: "Arch Logo Tee", colour: "Red", price: 50, imgs: ["images/tee-arch-red.jpg"], isNew: true },
  { id: "tee-arch-brown", wide: true, desc: ["Heavyweight washed cotton", "Arched LOMMIE varsity letters across the chest", "Thick ribbed collar, dropped shoulders", "Oversized boxy fit"], cat: "logotee", name: "Arch Logo Tee", colour: "Washed Brown", price: 50, imgs: ["images/tee-arch-brown.jpg"], isNew: true },
  { id: "tee-arch-black", wide: true, desc: ["Heavyweight washed cotton", "Arched LOMMIE varsity letters across the chest", "Thick ribbed collar, dropped shoulders", "Oversized boxy fit"], cat: "logotee", name: "Arch Logo Tee", colour: "Washed Black", price: 50, imgs: ["images/tee-arch-black.jpg"], isNew: true },
  { id: "tee-arch-white", wide: true, desc: ["Heavyweight washed cotton", "Arched LOMMIE varsity letters across the chest", "Thick ribbed collar, dropped shoulders", "Oversized boxy fit"], cat: "logotee", name: "Arch Logo Tee", colour: "White", price: 50, imgs: ["images/tee-arch-white.jpg"], isNew: true },
  { id: "hoodie-star-red", wide: true, desc: ["Washed heavyweight fleece", "Distressed star mark on the chest", "Kangaroo pocket, double-layer hood", "Boxy fit with dropped shoulders"], cat: "hoodie", name: "Star Hoodie", colour: "Faded Red", price: 50, imgs: ["images/hoodie-star-red.jpg"], isNew: true },
  { id: "hoodie-star-black", wide: true, desc: ["Washed heavyweight fleece", "Distressed star mark on the chest", "Kangaroo pocket, double-layer hood", "Boxy fit with dropped shoulders"], cat: "hoodie", name: "Star Hoodie", colour: "Washed Black", price: 84, imgs: ["images/hoodie-star-black.jpg"], isNew: true },
  { id: "hoodie-zip-brown", wide: true, desc: ["Washed heavyweight fleece", "Script LOMMIE logo on the chest", "Metal studs on the sleeves and body", "Two-way metal zip and frayed hem", "Cropped boxy fit"], cat: "hoodie", name: "Studded Zip Hoodie", colour: "Washed Brown", price: 84, imgs: ["images/hoodie-zip-brown.webp"], isNew: true },
  { id: "hoodie-zip-red", wide: true, desc: ["Washed heavyweight fleece", "Script LOMMIE logo on the chest", "Metal studs on the sleeves and body", "Two-way metal zip and frayed hem", "Cropped boxy fit"], cat: "hoodie", name: "Studded Zip Hoodie", colour: "Washed Red", price: 84, imgs: ["images/hoodie-zip-red.webp"], isNew: true },
  { id: "hoodie-zip-black", wide: true, desc: ["Washed heavyweight fleece", "Script LOMMIE logo on the chest", "Metal studs on the sleeves and body", "Two-way metal zip and frayed hem", "Cropped boxy fit"], cat: "hoodie", name: "Studded Zip Hoodie", colour: "Washed Black", price: 84, imgs: ["images/hoodie-zip-black.webp"], isNew: true },
  { id: "hoodie-zip-blue", wide: true, desc: ["Washed heavyweight fleece", "Script LOMMIE logo on the chest", "Metal studs on the sleeves and body", "Two-way metal zip and frayed hem", "Cropped boxy fit"], cat: "hoodie", name: "Studded Zip Hoodie", colour: "Washed Blue", price: 84, imgs: ["images/hoodie-zip-blue.webp"], isNew: true },
  { id: "hoodie-zip-pink", wide: true, desc: ["Washed heavyweight fleece", "Script LOMMIE logo on the chest", "Metal studs on the sleeves and body", "Two-way metal zip and frayed hem", "Cropped boxy fit"], cat: "hoodie", name: "Studded Zip Hoodie", colour: "Washed Pink", price: 84, imgs: ["images/hoodie-zip-pink.webp"], isNew: true },
  { id: "pants-purple", fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Purple", price: 80, imgs: ["images/pants-purple.jpg"], isNew: true },
  { id: "pants-green",  fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Green",  price: 80, imgs: ["images/pants-green.jpg"], isNew: true },
  { id: "pants-black",  fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Black",  price: 80, imgs: ["images/pants-black.jpg"], isNew: true },
  { id: "pants-red",    fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Red",    price: 80, imgs: ["images/pants-red.jpg"], isNew: true },
];

export const SIZES = ["S", "M", "L", "XL"];
