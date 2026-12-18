const express = require("express"),
  fs = require("fs");
const app = express();
app.use(require("cors")(), express.json({ limit: "5mb" }));
const FILE = "db.json";
const db = fs.existsSync(FILE)
  ? JSON.parse(fs.readFileSync(FILE))
  : {
      categories: [
        {
          id: 1,
          name: "Electronics",
          description: "Devices",
          status: "ACTIVE",
        },
      ],
      products: [
        {
          id: 1,
          name: "Wireless Mouse",
          sku: "EL-001",
          categoryId: 1,
          description: "2.4 GHz mouse",
          price: 599,
          quantity: 3,
          image: "",
          status: "ACTIVE",
        },
      ],
      movements: [],
    };
const save = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
const nextId = (list) => Math.max(0, ...list.map((x) => x.id)) + 1;
const fail = (res, code, message) => res.status(code).json({ message });
const find = (list, id) => list.find((x) => x.id === Number(id));

function productError(p, id) {
  if (!p.name?.trim() || !p.sku?.trim()) return "Name and SKU are required";
  if (
    db.products.some(
      (x) => x.id !== id && x.sku.toLowerCase() === p.sku.trim().toLowerCase(),
    )
  )
    return "SKU already exists";
  if (!(Number(p.price) > 0)) return "Price must be greater than zero";
  if (!Number.isInteger(Number(p.quantity)) || Number(p.quantity) < 0)
    return "Quantity must be 0 or more";
  if (!find(db.categories, p.categoryId)) return "Select a category";
}
const clean = (p) => ({
  name: p.name.trim(),
  sku: p.sku.trim(),
  categoryId: Number(p.categoryId),
  description: p.description || "",
  price: Number(p.price),
  quantity: Number(p.quantity),
  image: p.image || "",
  status: p.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
});

for (const [name, check, shape] of [
  ["products", productError, clean],
  [
    "categories",
    (c) => !c.name?.trim() && "Category name is required",
    (c) => ({
      name: c.name.trim(),
      description: c.description || "",
      status: c.status || "ACTIVE",
    }),
  ],
]) {
  const url = `/api/${name}`;
  app.get(url, (req, res) => res.json(db[name]));
  app.get(`${url}/:id`, (req, res) => {
    const item = find(db[name], req.params.id);
    item ? res.json(item) : fail(res, 404, "Not found");
  });
  app.post(url, (req, res) => {
    const error = check(req.body);
    if (error) return fail(res, 400, error);
    const item = { id: nextId(db[name]), ...shape(req.body) };
    db[name].push(item);
    save();
    res.status(201).json(item);
  });
  app.put(`${url}/:id`, (req, res) => {
    const item = find(db[name], req.params.id);
    if (!item) return fail(res, 404, "Not found");
    const error = check(req.body, item.id);
    if (error) return fail(res, 400, error);
    Object.assign(item, shape(req.body));
    save();
    res.json(item);
  });
  app.delete(`${url}/:id`, (req, res) => {
    const id = Number(req.params.id);
    if (!find(db[name], id)) return fail(res, 404, "Not found");
    if (name === "categories" && db.products.some((p) => p.categoryId === id))
      return fail(res, 409, "Category has products");
    db[name] = db[name].filter((x) => x.id !== id);
    save();
    res.status(204).end();
  });
}
app.get("/api/inventory", (req, res) =>
  res.json({ products: db.products, movements: db.movements }),
);
app.post("/api/inventory/adjust", (req, res) => {
  const { productId, type, quantity } = req.body;
  const product = find(db.products, productId),
    qty = Number(quantity);
  if (!product) return fail(res, 404, "Select a product");
  if (!["IN", "OUT"].includes(type) || !Number.isInteger(qty) || qty <= 0)
    return fail(res, 400, "Enter a whole number above 0");
  const next = product.quantity + (type === "IN" ? qty : -qty);
  if (next < 0) return fail(res, 400, "Not enough stock");
  product.quantity = next;
  db.movements.unshift({
    id: nextId(db.movements),
    productId: product.id,
    name: product.name,
    type,
    quantity: qty,
    balance: next,
    date: new Date().toISOString(),
  });
  save();
  res.json(product);
});
app.listen(4000, () => console.log("API on http://localhost:4000"));
