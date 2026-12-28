// The login page (login.html).
$(document).ready(function () {
  if (loggedInUser()) {
    window.location.href = "index.html";
    return;
  }

  $("#loginForm").on("submit", function (event) {
    event.preventDefault();
    if (loginUser($("#Username").val(), $("#Password").val())) {
      window.location.href = "index.html";
    } else {
      alert("Login Failed!");
    }
  });
});
