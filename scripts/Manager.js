// The stock page (Manager.html). Only for people who work at the bar.

// Returns the beers in stock that may be shown.
function visibleStock() {
  return DBstock.stock.filter((beer) => beer.visible);
}

$(document).ready(function () {
  if (!isManager(loggedInUser())) {
    window.location.href = "index.html";
    return;
  }

  const rows = visibleStock().map((beer) =>
    $("<tr>").append([beer.articleid, beer.name, beer.quantity].map((value) => $("<td>").text(value)))
  );
  $("#stockRows").append(rows);
});
