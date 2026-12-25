// The shopping cart and the orders. This file knows nothing about the page, so it can be tested on its own.
// Each item in the cart looks like this: { nr, name, category, price, qty }

const MAX_CART_ITEMS = 10;

class Cart {
  constructor() {
    this.items = [];
    this.undoSteps = [];
    this.redoSteps = [];
  }

  // Every change goes through here. The items are never changed in place, so the old list can be kept for undo.
  change(newItems) {
    this.undoSteps.push(this.items);
    this.redoSteps = [];
    this.items = newItems;
  }

  has(nr) {
    return this.items.some((item) => item.nr === nr);
  }

  // Throws an Error with a message for the user if the beverage cannot be added.
  add(beverage) {
    if (this.has(beverage.nr)) {
      throw new Error("This item is already added!");
    }
    if (this.items.length >= MAX_CART_ITEMS) {
      throw new Error("Cart can have only " + MAX_CART_ITEMS + " elements!");
    }
    this.change([...this.items, { ...beverage, qty: 1 }]);
  }

  remove(nr) {
    if (this.has(nr)) {
      this.change(this.items.filter((item) => item.nr !== nr));
    }
  }

  // Returns false, and changes nothing, if the quantity is not a whole number of at least 1.
  setQuantity(nr, qty) {
    if (!Number.isInteger(qty) || qty < 1 || !this.has(nr)) {
      return false;
    }
    this.change(this.items.map((item) => (item.nr === nr ? { ...item, qty } : item)));
    return true;
  }

  // Counted in cents, because adding decimals gives results like 0.30000000000000004.
  total() {
    const cents = this.items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.qty, 0);
    return cents / 100;
  }

  canUndo() {
    return this.undoSteps.length > 0;
  }

  canRedo() {
    return this.redoSteps.length > 0;
  }

  undo() {
    if (this.canUndo()) {
      this.redoSteps.push(this.items);
      this.items = this.undoSteps.pop();
    }
  }

  redo() {
    if (this.canRedo()) {
      this.undoSteps.push(this.items);
      this.items = this.redoSteps.pop();
    }
  }
}

class OrderList {
  constructor() {
    this.orders = [];
  }

  // Saves the cart as an order. numberOfPeople is only used for a group.
  // Returns a new, empty cart, because a paid order cannot be undone.
  place(cart, userId, orderType, numberOfPeople) {
    if (cart.items.length === 0) {
      throw new Error("The cart is empty!");
    }
    if (orderType === "Group" && (!Number.isInteger(numberOfPeople) || numberOfPeople < 2)) {
      throw new Error("A group needs at least 2 people!");
    }
    this.orders.push({
      orderId: this.orders.length + 1,
      items: cart.items,
      total: cart.total(),
      userId,
      orderType,
      numberOfPeople: orderType === "Group" ? numberOfPeople : 1,
    });
    return new Cart();
  }
}
