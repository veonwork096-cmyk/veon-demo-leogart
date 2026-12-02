// All facts come from veon/client.json (leogart). Nothing here is invented:
// see the source id next to each value. Prices: company.products_services[0..1].
// Course B price is a client_decision (the 4000 UAH price belongs to an unconfirmed Black Friday offer).

export interface Phone {
  display: string;
  href: string;
  note?: string;
}

export const mainPhone: Phone = {
  display: "097 200 05 57",
  href: "tel:+380972000557",
}; // company.contacts.phones[0], W-F010

export const otherPhones: Phone[] = [
  { display: "+380 73 200 05 57", href: "tel:+380732000557" }, // phones[1]
  { display: "+380 66 200 05 57", href: "tel:+380662000557" }, // phones[2]
  { display: "+380 95 200 05 57", href: "tel:+380952000557" }, // phones[4]
];

export const truskavetskaPhone: Phone = {
  display: "+380 73 200 05 56",
  href: "tel:+380732000556",
  note: "філія на Трускавецькій",
}; // phones[3]

export const email = "leogartautoschool@gmail.com"; // company.contacts.emails[0]
export const schedule = "Щодня 10:00–20:00"; // company.contacts.schedule[0], W-F011

export interface Social {
  name: string;
  url: string;
}

export const socials: Social[] = [
  { name: "Instagram", url: "https://instagram.com/leogart.lviv.ua/" },
  { name: "Facebook", url: "https://facebook.com/leogart.lviv.ua/" },
  { name: "YouTube", url: "https://www.youtube.com/@leogart-.2668" },
]; // socials[] status confirmed

export const youtube = socials[2];

export interface Category {
  id: string;
  code: string;
  /** code with break opportunities after the slash */
  parts: string[];
  vehicle: string;
  terms: string[];
  price: number | null;
}

export const categories: Category[] = [
  {
    id: "cat-a",
    code: "A/A1",
    parts: ["A/", "A1"],
    vehicle: "Мотоцикл, мопед",
    terms: ["Навчання 2 місяці", "Учні від 16 років", "Водіння 650 грн/год"],
    price: 6000,
  }, // W-F004
  {
    id: "cat-b",
    code: "B",
    parts: ["B"],
    vehicle: "Легковий автомобіль",
    terms: ["Механіка або автомат"],
    price: null,
  }, // products_services[6]; price: client_decision
  { id: "cat-be", code: "BE", parts: ["BE"], vehicle: "Легковий з причепом", terms: [], price: 8000 },
  { id: "cat-c", code: "C/C1", parts: ["C/", "C1"], vehicle: "Вантажний автомобіль", terms: [], price: 8000 },
  { id: "cat-ce", code: "CE/C1E", parts: ["CE/", "C1E"], vehicle: "Вантажний з причепом", terms: [], price: 9000 },
  { id: "cat-d", code: "D", parts: ["D"], vehicle: "Автобус", terms: [], price: 8000 },
]; // products_services[1], W-F003

export interface Branch {
  street: string;
  address: string;
  mapQuery: string;
  phone: Phone;
  phoneNote: string;
  note?: string;
}

const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const branches: Branch[] = [
  {
    street: "Тютюнників, 55",
    address: "79000, м. Львів, вул. Тютюнників, 55",
    mapQuery: mapsSearch("Львів, вул. Тютюнників, 55"),
    phone: mainPhone,
    phoneNote: "загальний номер",
    note: "головна адреса",
  },
  {
    street: "Героїв УПА, 65",
    address: "м. Львів, вул. Героїв УПА, 65",
    mapQuery: mapsSearch("Львів, вул. Героїв УПА, 65"),
    phone: mainPhone,
    phoneNote: "загальний номер",
  },
  {
    street: "Б. Хмельницького, 63",
    address: "м. Львів, вул. Б. Хмельницького, 63",
    mapQuery: mapsSearch("Львів, вул. Богдана Хмельницького, 63"),
    phone: mainPhone,
    phoneNote: "загальний номер",
  },
  {
    street: "Трускавецька, 2в",
    address: "м. Львів, вул. Трускавецька, 2в",
    mapQuery: mapsSearch("Львів, вул. Трускавецька, 2в"),
    phone: truskavetskaPhone,
    phoneNote: "номер філії",
  },
]; // company.contacts.addresses, W-F002

export const formatPrice = (n: number) => `${n.toLocaleString("uk-UA").replace(/\s/g, " ")} грн`;

export const nav = [
  { href: "#categories", label: "Ціни" },
  { href: "#how-it-works", label: "Навчання" },
  { href: "#offers", label: "Акції" },
  { href: "#branches", label: "Філії" },
  { href: "#contact", label: "Контакти" },
];

export const FUTURE_NOTE = "Розділ у розробці";
export const FUTURE_FULL = "Зʼявиться в повній версії сайту";
