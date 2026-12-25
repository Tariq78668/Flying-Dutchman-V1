// Run with: npm test (Node 20 or newer, nothing to install)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Loads the scripts the way a page does: one after the other, sharing their global names.
function loadScripts(...names) {
  const stored = new Map();
  const context = vm.createContext({
    localStorage: {
      getItem: (key) => (stored.has(key) ? stored.get(key) : null),
      setItem: (key, value) => stored.set(key, String(value)),
      removeItem: (key) => stored.delete(key),
    },
  });
  for (const name of names) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../scripts", name), "utf8"), context, { filename: name });
  }
  return (code) => vm.runInContext(code, context);
}

// Values from another context have other prototypes, so they are compared as plain data.
const plain = (value) => JSON.parse(JSON.stringify(value));

const run = loadScripts("Beverages.js", "DBLoaded.js", "loader.js", "cart.js");
const Cart = run("Cart");
const OrderList = run("OrderList");
const vodka = { nr: "1", name: "Vanlig Vodka", category: "Okryddad sprit", price: 195 };
const beer = { nr: "2", name: "Ale", category: "Öl, Ale", price: 19.9 };

test("the cart adds, counts and removes", () => {
  const cart = new Cart();
  cart.add(vodka);
  cart.add(beer);
  assert.equal(cart.setQuantity("2", 3), true);
  assert.equal(cart.total(), 254.7);
  cart.remove("1");
  assert.deepEqual(plain(cart.items), [{ ...beer, qty: 3 }]);
});

test("the same beverage cannot be added twice", () => {
  const cart = new Cart();
  cart.add(vodka);
  assert.throws(() => cart.add(vodka), /already added/);
});

test("the cart holds 10 different beverages", () => {
  const cart = new Cart();
  for (let nr = 1; nr <= 10; nr++) cart.add({ ...beer, nr: String(nr) });
  assert.throws(() => cart.add({ ...beer, nr: "11" }), /only 10/);
});

test("a wrong quantity changes nothing", () => {
  const cart = new Cart();
  cart.add(vodka);
  for (const wrong of [0, -2, 1.5, NaN]) assert.equal(cart.setQuantity("1", wrong), false);
  assert.equal(cart.total(), 195);
});

test("undo and redo work for every kind of change", () => {
  const cart = new Cart();
  cart.add(vodka);
  cart.setQuantity("1", 2);
  cart.remove("1");
  cart.undo();
  assert.equal(cart.total(), 390);
  cart.undo();
  assert.equal(cart.total(), 195);
  cart.redo();
  assert.equal(cart.total(), 390);
  cart.add(beer);
  assert.equal(cart.canRedo(), false);
});

test("an order remembers who, what and for how many", () => {
  const orders = new OrderList();
  const cart = new Cart();
  cart.add(vodka);
  assert.throws(() => orders.place(cart, "28", "Group", 1), /at least 2/);
  const next = orders.place(cart, "28", "Group", 4);
  assert.deepEqual(plain(next.items), []);
  assert.equal(next.canUndo(), false);
  assert.deepEqual(plain(orders.orders), [
    { orderId: 1, items: [{ ...vodka, qty: 1 }], total: 195, userId: "28", orderType: "Group", numberOfPeople: 4 },
  ]);
  assert.throws(() => orders.place(next, "28", "Single"), /empty/);
});

test("every beverage has a number, name, category and price", () => {
  const beverages = plain(run("allBeverages()"));
  assert.equal(beverages.length, 38);
  assert.equal(new Set(beverages.map((beverage) => beverage.nr)).size, 38);
  for (const beverage of beverages) {
    assert.ok(beverage.name && beverage.category && beverage.price > 0, JSON.stringify(beverage));
    assert.doesNotMatch(beverage.name + beverage.category, /Ã|Â/);
  }
});

test("beverage types are listed once", () => {
  const types = plain(run("beverageTypes()"));
  assert.ok(types.includes("Öl, Ale"));
  assert.equal(types.filter((type) => type.replace(/ /g, "") === "Whisky,Malt").length, 1);
});

test("strong beverages are stronger than asked for", () => {
  const strong = plain(run("allStrongBeverages(39)"));
  assert.ok(strong.some(([name]) => name === "Braastad XO"));
  assert.ok(!strong.some(([name]) => name === "Vanlig Vodka"));
});

test("login, login data and logout", () => {
  const page = loadScripts("DBLoaded.js", "loader.js");
  assert.equal(page('loginUser("test", "wrong")'), null);
  assert.equal(page('loginUser("nobody", "x")'), null);
  assert.equal(page("loggedInUser()"), null);
  assert.equal(page('loginUser("test", findUser("test").password).username'), "test");
  assert.equal(page("isManager(loggedInUser())"), true);
  page("logoutUser()");
  assert.equal(page("loggedInUser()"), null);
  assert.equal(page('localStorage.setItem("loggedin", "{broken"); loggedInUser()'), null);
});

test("accounts of known and unknown users", () => {
  const page = loadScripts("DBLoaded.js", "loader.js");
  assert.equal(page('changeBalance("test", "125")'), true);
  assert.equal(page('userDetails("test")[5]'), "125");
  assert.equal(page('changeBalance("nobody", "125")'), false);
  assert.equal(page('userDetails("nobody")'), null);
});
