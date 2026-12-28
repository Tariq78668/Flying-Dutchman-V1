// The order page (index.html). The data comes from loader.js and the cart logic from cart.js.

const TRANSLATIONS = {
  english: { title: "The Flying Dutchman", categories: "Categories", logout: "Log out", cart: "Cart" },
  urdu: { title: "اڑتا ہوا ڈچ مین", categories: "اقسام", logout: "لاگ آوٹ", cart: "ٹوکری" },
};

function toggleMenu() {
  document.getElementById("myTopnav").classList.toggle("responsive");
}

function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}

$(document).ready(function () {
  const user = loggedInUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const beverages = allBeverages();
  const orderList = new OrderList();
  let cart = new Cart();

  // ---------------------------------------------------------------------------------------------------
  // Beverages and categories

  function showCategories() {
    beverageTypes().forEach(function (type) {
      $("<div class='category-items'>")
        .append($("<p>").text(type))
        .on("click", () => filterBeverages(type))
        .appendTo("#categories");
    });
  }

  function showBeverages() {
    beverages.forEach(function (beverage) {
      const button = $("<button class='addtoCart'>Add to Cart</button>").on("click", () => addToCart(beverage.nr));
      $("<div class='card' draggable='true'>")
        .data("beverage", beverage)
        .append($("<h3>").text(beverage.name), $("<p class='price'>").text(formatPrice(beverage.price)), $("<p>").append(button))
        .on("dragstart", (event) => event.originalEvent.dataTransfer.setData("text/plain", beverage.nr))
        .appendTo("#fooditems");
    });
  }

  // Without a category, everything is shown.
  function filterBeverages(category) {
    $("#fooditems .card").each(function () {
      const hide = Boolean(category) && $(this).data("beverage").category !== category;
      $(this).toggleClass("hideFoodItem", hide);
    });
  }

  // ---------------------------------------------------------------------------------------------------
  // Cart

  function showCart() {
    $("#orderItems").empty().append(cart.items.map(cartRow));
    $("#checkoutBtn").toggle(cart.items.length > 0);
    $("#btnUndo").prop("disabled", !cart.canUndo()).toggleClass("disabled", !cart.canUndo());
    $("#btnRedo").prop("disabled", !cart.canRedo()).toggleClass("disabled", !cart.canRedo());
    $("#fooditems .card").each(function () {
      $(this).find(".addtoCart").toggleClass("hideAddToCartButton", cart.has($(this).data("beverage").nr));
    });
  }

  function cartRow(item, index) {
    const quantity = $("<input class='quantity' type='number' min='1' aria-label='Quantity'>").val(item.qty);
    quantity.on("change", function () {
      cart.setQuantity(item.nr, Number(quantity.val()));
      showCart(); // also puts the old number back if the new one was not valid
    });
    const removeButton = $("<button class='item-remove remove-item' aria-label='Remove'><i class='fa fa-remove'></i></button>");
    removeButton.on("click", function () {
      cart.remove(item.nr);
      showCart();
    });

    return $("<div class='order-item'>").append(
      $("<p class='item-number'>").text(index + 1),
      $("<p class='item-name'>").text(item.name),
      $("<p class='item-price'>").text(formatPrice(item.price)),
      $("<p class='item-quantity'>").append(quantity),
      removeButton
    );
  }

  function addToCart(nr) {
    const beverage = beverages.find((item) => item.nr === nr);
    if (!beverage) {
      return; // something else was dropped on the cart
    }
    try {
      cart.add(beverage);
    } catch (error) {
      alert(error.message);
    }
    showCart();
  }

  $("#btnUndo").on("click", function () {
    cart.undo();
    showCart();
  });

  $("#btnRedo").on("click", function () {
    cart.redo();
    showCart();
  });

  $(".orderlist")
    .on("dragover", (event) => event.preventDefault()) // allows dropping here
    .on("drop", function (event) {
      event.preventDefault();
      addToCart(event.originalEvent.dataTransfer.getData("text/plain"));
    });

  // ---------------------------------------------------------------------------------------------------
  // Checkout: first the order type, then the payment

  function chosenOrderType() {
    return $("input[name='ordertype']:checked").val();
  }

  function numberOfPeople() {
    return Number($("#numberOfPeopleInGroup").val());
  }

  function showGroupInput() {
    $("#groupInput").toggle(chosenOrderType() === "Group");
  }

  $("#checkoutConfirm").on("click", function () {
    $("input[name='ordertype'][value='Single']").prop("checked", true);
    $("#numberOfPeopleInGroup").val("");
    showGroupInput();
    $("#payment_confirm_form").hide();
    $("#order_confirm_form").show();
    $("#checkoutModal").show();
  });

  $("input[name='ordertype']").on("change", showGroupInput);

  $("#btnOrderConfirm").on("click", function () {
    if (chosenOrderType() === "Group" && !(Number.isInteger(numberOfPeople()) && numberOfPeople() >= 2)) {
      alert("Please enter the number of people in the group, at least 2!");
      return;
    }
    $("#showTotalBill").text(formatPrice(cart.total()));
    $("#order_confirm_form").hide();
    $("#payment_confirm_form").show();
  });

  $("#btnPaymentConfirm").on("click", function () {
    try {
      cart = orderList.place(cart, user.id, chosenOrderType(), numberOfPeople());
    } catch (error) {
      alert(error.message);
      return;
    }
    showCart();
    $("#checkoutModal").hide();
  });

  // ---------------------------------------------------------------------------------------------------
  // Orders, menu and language

  $("#showOrder").on("click", function (event) {
    event.preventDefault();
    const rows = orderList.orders.map((order) =>
      $("<tr>").append(
        [
          order.orderId,
          order.items.map((item) => item.qty + " x " + item.name).join(", "),
          formatPrice(order.total),
          order.orderType,
          order.numberOfPeople,
          order.userId,
        ].map((value) => $("<td>").text(value))
      )
    );
    $("#tableBody").empty().append(rows);
    $("#noOrders").toggle(rows.length === 0);
    $("#orderShowModal").show();
  });

  $(".close").on("click", () => $(".modal").hide());
  $("#refreshCategory").on("click", () => filterBeverages());
  $("#menuButton").on("click", toggleMenu);
  if (!isManager(user)) {
    $("#stockLink").remove();
  }

  $("#logout").on("click", function () {
    logoutUser();
    window.location.href = "login.html";
  });

  function showLanguage(language) {
    const texts = TRANSLATIONS[language] || TRANSLATIONS.english;
    $("#title").text(texts.title);
    $("#cate_Name").text(texts.categories);
    $("#logoutText").text(texts.logout);
    $("#cart").text(texts.cart);
  }

  showLanguage(new URLSearchParams(window.location.search).get("ln"));
  showCategories();
  showBeverages();
  showCart();
});
