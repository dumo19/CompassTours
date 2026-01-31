import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

import TRAVELERS from "./temp-users.json" assert { type: "json" };

const USER_ID = 8; // TODO: insert database user ID
const USERNAME = `C4131F25S2U${USER_ID}`;

console.info("Connecting to database...");

let connection;
try {
  connection = await mysql.createConnection({
    host: "cse-mysql-classes-02.cse.umn.edu",
    port: 3306,
    user: USERNAME,
    database: USERNAME,
    password: "gopher19", // TODO: insert database password
  });
} catch (error) {
  console.error("Failed to connect to database:");
  console.error(error);
  process.exit(1);
}

const SALT_ROUNDS_COUNT = 10;

const USERS = [
  // Place any of the new users you would like to add below in the following format:
  ["new username here", "new password here"],
];

try {
  for (const t of TRAVELERS) {
    const hashedPassword = bcrypt.hashSync(t.password, SALT_ROUNDS_COUNT);
    await connection.query(
      "INSERT INTO accounts (username, password) VALUES (?,?);",
      [t.username, hashedPassword],
    );
    await connection.query(
      "INSERT INTO travelers (username, first_name, last_name, street, city, state, country, email, phone_number, people, status) VALUES (?,?,?,?,?,?,?,?,?,?,?);",
      [
        t.username,
        t.first_name,
        t.last_name,
        t.street,
        t.city,
        t.state,
        t.country,
        t.email,
        t.phone,
        t.people,
        "In Progress",
      ],
    );
  }
  console.log("successfully added users");

  // for (const [username, plaintextPassword] of USERS) {
  //   const hashedPassword = bcrypt.hashSync(
  //     plaintextPassword,
  //     SALT_ROUNDS_COUNT,
  //   );
  //   connection.query("INSERT INTO users (username, password) VALUES (?, ?)", [
  //     username,
  //     hashedPassword,
  //   ]);
  //   console.info(`Successfully created user "${username}".`);
  // }

  await connection.commit();
} catch (error) {
  console.error("Failed to add users to the users table:");
  console.error(error);
  process.exitCode = 1;
} finally {
  await connection.end();
}
