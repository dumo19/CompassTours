const logout = document.getElementById("logout");

logout.addEventListener("click", () => {
  console.log("logout clicked");
  fetch("/logout", { method: "POST" }).then((res) => {
    if (res.ok) {
      console.log("logout successful");
    }
  });
});
