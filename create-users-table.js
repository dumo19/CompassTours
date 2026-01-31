import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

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
    password: "gopher19",
  });
} catch (error) {
  console.error("Failed to connect to database:");
  console.error(error);
  process.exit(1);
}

console.info("Connected to database, creating accounts table...");

try {
  await connection.query(
    "CREATE TABLE IF NOT EXISTS accounts (\
            username VARCHAR(255) PRIMARY KEY NOT NULL,\
            password VARCHAR(255) NOT NULL\
        );",
  );
} catch (error) {
  console.error("Failed to create users table:");
  console.error(error);
  await connection.end();
  process.exit(1);
}

try {
  await connection.query(
    "CREATE TABLE IF NOT EXISTS travelers (\
            id INT AUTO_INCREMENT PRIMARY KEY, \
            username VARCHAR(255) NOT NULL, \
            first_name VARCHAR(255) NOT NULL,\
            last_name VARCHAR(255) NOT NULL,\
            street VARCHAR(255) NOT NULL,\
            city VARCHAR(255) NOT NULL,\
            state VARCHAR(255) NOT NULL,\
            country VARCHAR(255) NOT NULL,\
            email VARCHAR(255) NOT NULL,\
            phone_number VARCHAR(255) NOT NULL,\
            people INT NOT NULL, \
            status VARCHAR(255), \
            FOREIGN KEY (username) REFERENCES accounts(username) \
              ON DELETE CASCADE \
              ON UPDATE CASCADE        );",
  );
} catch (error) {
  console.error("Failed to create users table:");
  console.error(error);
  await connection.end();
  process.exit(1);
}

console.info(
  "Successfully created users table, inserting admin user into account table...",
);

const SALT_ROUNDS_COUNT = 10;
// Note: inserting this grader user is required so that we can grade your assignment.
const ADMIN_USERNAME = "admin";
const ADMIN_PLAINTEXT_PASSWORD = "testpassword";

try {
  const hashedPassword = bcrypt.hashSync(
    ADMIN_PLAINTEXT_PASSWORD,
    SALT_ROUNDS_COUNT,
  );
  connection.query("INSERT INTO accounts (username, password) VALUES (?, ?)", [
    ADMIN_USERNAME,
    hashedPassword,
  ]);
  console.info(`Successfully created user "${ADMIN_USERNAME}".`);

  await connection.commit();
} catch (error) {
  console.error("Failed to add users to the users table:");
  console.error(error);
  process.exitCode = 1;
} finally {
  await connection.end();
}

await connection.end();
