const navLeft = document.getElementById("nav-left");

document.getElementById("home-link").onclick = () => {
  window.location.href = "/index.html";
};

async function makeNav() {
  console.log("building nav...");
  let user;
  let registered;
  try {
    // get session info
    await fetch("/session-info")
      .then((res) => res.json())
      .then((data) => {
        user = data.username;
        registered = data.registered;
      })
      .catch((error) => {
        console.error("error getting session info:", error);
      });

    console.log(user);

    if (user === "admin") {
      makeNavAdmin();
    } else if (user) {
      makeNavUser(user, registered);
    } else {
      makeNavGuest();
    }

    console.log("nav created");
  } catch (error) {
    console.error("error getting session info");
  }
}

function makeNavAdmin() {
  displaySession("Admin");
  makeLogoutButton();

  viewRegistrants();
}

function makeNavUser(user, registered) {
  displaySession(user);
  makeLogoutButton();
  makeDeleteUserButton();

  if (registered) {
    makeEditInfoButton();
  } else {
    makeRegisterButton();
  }
}

function makeNavGuest() {
  makeLoginButton();
  makeRegisterButton();
}

function displaySession(user) {
  const sessionDisplay = document.createElement("div");
  sessionDisplay.textContent = user;
  sessionDisplay.classList.add("session-display");
  navLeft.append(sessionDisplay);
}

function makeLoginButton() {
  const loginButton = document.createElement("div");
  loginButton.textContent = "Login";
  loginButton.classList.add("flat-button", "login-button");
  loginButton.onclick = () => {
    window.location.href = "/login.html";
  };

  navLeft.append(loginButton);
}

function logout() {
  console.log("logout clicked");
  fetch("/logout", { method: "POST" }).then((res) => {
    if (res.ok) {
      console.log("logout successful");
      window.location.href = "/index.html";
    }
  });
}

function deleteAccount() {
  console.log("delete account clicked");
  fetch("/delete-account", { method: "POST" }).then((res) => {
    console.log("delete account successful");
    if (res.ok) {
      fetch("/logout", { method: "POST" }).then((res) => {
        if (res.ok) {
          console.log("logout successful");
          window.location.href = "/index.html";
        }
      });
    }
  });
}

function makeLogoutButton() {
  const logoutButton = document.createElement("div");
  logoutButton.textContent = "Logout";
  logoutButton.classList.add("flat-button", "logout-button");
  logoutButton.onclick = () => logout();

  navLeft.append(logoutButton);
}

function makeDeleteUserButton() {
  const deleteButton = document.createElement("div");
  deleteButton.textContent = "Delete Account";
  deleteButton.classList.add("flat-button", "delete-button");
  deleteButton.onclick = () => deleteAccount();

  navLeft.append(deleteButton);
}

function makeRegisterButton() {
  const regContainer = document.getElementById("register-container");
  const regButton = document.createElement("div");
  regButton.textContent = "Register Now!";
  regButton.classList.add(
    "flat-button",
    "registrants-button",
    "register-button",
  );
  regButton.onclick = () => {
    window.location.href = "/register";
  };

  regContainer.append(regButton);
}

function makeEditInfoButton() {
  const regContainer = document.getElementById("register-container");
  const regButton = document.createElement("div");
  regButton.textContent = "Edit Information";
  regButton.classList.add("flat-button", "registrants-button", "info-button");
  regButton.onclick = () => {
    window.location.href = "/edit-self";
  };

  regContainer.append(regButton);
}

function viewRegistrants() {
  const regContainer = document.getElementById("register-container");
  const regButton = document.createElement("div");
  regButton.textContent = "View Registrants";
  regButton.classList.add("flat-button", "registrants-button");
  regButton.onclick = () => {
    window.location.href = "/registrants.html";
  };

  regContainer.append(regButton);
}

window.addEventListener("load", makeNav);
