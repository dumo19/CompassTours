import express, { request, response } from "express";
import { urlencoded } from "express";
import mysql2 from "mysql2/promise"; // create mysql2 object
import session from "express-session";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();
const PORT = process.env.PORT || 3033;
const USERNAME = process.env.USERNAME;
const PASSWORD = process.env.PASSWORD;
const SALT_ROUNDS_COUNT = process.env.SALT_ROUNDS_COUNT;

const app = express(); // instantiate express
app.use(express.json());
app.use(urlencoded({ extended: true }));
app.use(express.static("static"));
app.use(express.static("static/html")); // serve files from server's directory

app.set("views", "static/views");
app.set("view engine", "pug");

app.use(
  session({
    secret: "compasssecret",
    resave: false,
    saveUninitialized: true,
  }),
);

let connection;

//Connect to the database
try {
  connection = await mysql2.createConnection({
    host: "cse-mysql-classes-02.cse.umn.edu", // use localhost for port forwarding
    port: 3306,
    user: USERNAME,
    database: USERNAME,
    password: PASSWORD,
  });
  console.log("Connected to MYSQL database!");
} catch (error) {
  console.error("Could not connect to database", error);
}

app.get("/session-info", async (req, res) => {
  if (!req.session.value) {
    return res.json({ username: null, registered: false });
  } else {
    try {
      const [results] = await connection.execute(
        "SELECT * FROM travelers WHERE username = ?;",
        [req.session.value],
      );

      if (results.length === 0) {
        return res.json({ username: req.session.value, registered: false });
      } else {
        return res.json({ username: req.session.value, registered: true });
      }
    } catch (error) {
      console.error("error getting registration status:", error);
    }
  }
});

app.post("/create-user", async (req, res) => {
  console.log("Attempting to create user...");
  const postData = req.body;
  console.log("post data:", postData);

  if (postData.password !== postData.confirm_password) {
    console.log("passwords dont match");
    return res.sendStatus(409);
  }

  const hashedPassword = bcrypt.hashSync(postData.password, SALT_ROUNDS_COUNT);

  try {
    const [existing] = await connection.execute(
      "SELECT * FROM travelers WHERE username = ?;",
      [postData.username],
    );

    if (existing.length > 0) {
      console.log("user already exists");
      return res.sendStatus(401);
    }

    await connection.execute(
      "INSERT into accounts (username, password) VALUES (?, ?);",
      [postData.username, hashedPassword],
    );

    console.log("user added to users table");
    req.session.value = postData.username;
    return res.sendStatus(200);
  } catch (error) {
    console.error("Error creating user in users table:", error);
  }
});

app.post("/login", async (req, res) => {
  const postData = req.body;
  console.log("attempting to log in...", postData.username);

  try {
    const [results] = await connection.execute(
      "SELECT password FROM accounts WHERE username = ?;",
      [postData.username],
    );
    console.log(results);
    // no username in the database
    if (results.length === 0) {
      return res.sendStatus(401);
    }

    const storedHash = results[0].password;
    const passwordsMatch = bcrypt.compareSync(postData.password, storedHash);

    if (passwordsMatch) {
      console.log("login successful");
      req.session.value = postData.username;
      return res.sendStatus(200);
    } else {
      console.log("login unsuccessful");
      return res.sendStatus(401);
    }
  } catch (error) {
    console.error("error logging in:", error);
    return res.sendStatus(500);
  }
});

app.post("/logout", (req, res) => {
  console.log("server logout acknowledged");
  if (req.session.value) {
    req.session.destroy(() => {
      console.log("destroying session");
      res.sendStatus(200);
    });
  } else {
    console.log("Not logged in");
    res.sendStatus(200);
  }
});

// Register button for index.html
app.get("/register", (req, res) => {
  console.log("server register acknowledged");
  console.log("user logged in:", req.session.value);
  if (!req.session.value) {
    return res.redirect(302, "/login.html");
  } else {
    return res.redirect(302, "/register.html");
  }
});

app.post("/register-user", async (req, res) => {
  console.log("Attempting to register user...");
  const postData = req.body;
  console.log("post data:", postData);
  console.log("logged in as:", req.session.value);

  var username;
  if (!req.session.value) {
    res.redirect(302, "/login.html");
  } else {
    username = req.session.value;
  }

  try {
    const [existing] = await connection.execute(
      "SELECT * FROM travelers WHERE username = ?;",
      [req.session.value],
    );

    // user already exists
    if (existing.length > 0) {
      console.log("user already is registered");
      return res.sendStatus(409);
    }

    const [result] = await connection.execute(
      `INSERT INTO travelers (
			username,
			first_name,
			last_name,
			street,
			city,
			state,
			country,
			email,
			phone_number,
			people,
			status
			) VALUES (?,?,?,?,?,?,?,?,?,?,?);`,
      [
        username,
        postData.first_name,
        postData.last_name,
        postData.street,
        postData.city,
        postData.state,
        postData.country,
        postData.email,
        postData.phone_number,
        postData.people,
        "In Progress",
      ],
    );
    console.log(`registered user with ID: ${result.id}`);
    // return res.redirect("/index.html");
    return res.sendStatus(200);
  } catch (error) {
    console.error("Error registering user:", error);
  }
});

app.get("/travelers-info/:sort/:order/:status", async (req, res) => {
  const sortParam = req.params.sort;
  const orderParam = req.params.order;
  const statusParam = req.params.status;
  // console.log(sortParam, orderParam, statusParam)
  // console.log("attempting to get traveler info")
  let query = `SELECT * FROM travelers`;
  let params = [];

  if (statusParam !== "all") {
    query += ` WHERE status = ?`;
    params.push(statusParam);
  }

  query += ` ORDER BY ${sortParam} ${orderParam};`;

  try {
    const [results] = await connection.execute(query, params);
    // console.log(results)
    if (results.length == 0) console.log("No entries in travelers");
    return res.json(results);
  } catch (error) {
    console.error("Error getting data from travelers table:", error);
    res.sendStatus(500);
  }
});

app.delete("/delete-traveler/:id", async (req, res) => {
  console.log("delete attempting");
  const idParam = req.params.id;
  const travelerId = parseInt(idParam);

  try {
    const [results] = await connection.execute(
      "DELETE FROM travelers WHERE id = ?;",
      [travelerId],
    );

    if (results.affectedRows === 0) {
      return res.sendStatus(400);
    } else {
      return res.sendStatus(200);
    }
  } catch (error) {
    console.error("Error removing traveler:", error);
    return res.sendStatus(500);
  }
});

app.get("/edit-traveler/:id", async (req, res) => {
  const idParam = req.params.id;
  const travelerId = parseInt(idParam);

  try {
    const [results] = await connection.execute(
      "SELECT * FROM travelers WHERE id = ?;",
      [travelerId],
    );

    if (results.length === 0) {
      console.log("user not found");
      return res.sendStatus(404);
    }

    res.render("edit-traveler", results[0]);
  } catch (error) {
    console.log("error app.get(/edit-todo):", error);
  }
});

app.post("/edit-traveler/:id", async (req, res) => {
  const travelerId = req.params.id;
  const postData = req.body;
  console.log(postData);
  try {
    const [results] = await connection.execute(
      "UPDATE travelers SET first_name = ?, last_name = ?, street = ?, city = ?, state = ?, country = ?, email = ?, phone_number = ?, people = ? WHERE id = ?;",
      [
        postData.first_name,
        postData.last_name,
        postData.street,
        postData.city,
        postData.state,
        postData.country,
        postData.email,
        postData.phone_number,
        postData.people,
        travelerId,
      ],
    );

    res.redirect(302, "/registrants.html");
  } catch (error) {
    console.error("error updating travelers:", error);
  }
});

app.get("/edit-self", async (req, res) => {
  // const idParam = req.params.id;
  // const travelerId = parseInt(idParam);

  if (req.session.value === null) {
    console.log("user not registered");
    return res.sendStatus(404);
  }

  try {
    const [results] = await connection.execute(
      "SELECT * FROM travelers WHERE username = ?;",
      [req.session.value],
    );

    if (results.length === 0) {
      console.log("user not found");
      return res.sendStatus(404);
    }

    res.render("edit-self", results[0]);
  } catch (error) {
    console.log("error app.get(/edit-todo):", error);
  }
});

app.post("/edit-self/:id", async (req, res) => {
  const travelerId = req.params.id;
  const postData = req.body;
  console.log(postData);
  try {
    const [results] = await connection.execute(
      "UPDATE travelers SET first_name = ?, last_name = ?, street = ?, city = ?, state = ?, country = ?, email = ?, phone_number = ?, people = ? WHERE id = ?;",
      [
        postData.first_name,
        postData.last_name,
        postData.street,
        postData.city,
        postData.state,
        postData.country,
        postData.email,
        postData.phone_number,
        postData.people,
        travelerId,
      ],
    );

    res.redirect(302, "/index.html");
  } catch (error) {
    console.error("error updating travelers:", error);
  }
});

app.post("/change-status/:id/:newStatus", async (req, res) => {
  const idParam = req.params.id;
  const travelerId = parseInt(idParam);
  const travelerStatus = req.params.newStatus;

  try {
    await connection.execute("UPDATE travelers SET status = ? WHERE id = ?;", [
      travelerStatus,
      travelerId,
    ]);
    console.log(`status for id=${travelerId} set to ${travelerStatus}`);
  } catch (error) {
    console.error("error updating status:", error);
  }
});

app.post("/delete-account", (req, res) => {
  const user = req.session.value;
  // const response = fetch('/logout');

  try {
    connection.execute("DELETE FROM travelers WHERE username = ?;", [user]);

    connection.execute("DELETE FROM accounts WHERE username = ?", [user]);

    return res.sendStatus(200);
  } catch (error) {
    console.error("error deleting account:", error);
    return res.sentStatus(400);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on localhost:${PORT}`);
});
