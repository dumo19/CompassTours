# Final Project

By: Aidan DuMond

## Overview

This project is a webiste for a fake group travel website called "Compass Tours". Users can create an accout, sign in, and register for the trip. The Admin can view who has regsitered for the trip and remove and edit users that have registered. If no one is signed in, they can only see the home page.

## Prerequisites

- Node.js
  - bcryptjs
  - express
  - express-session
  - mysql2
  - prettier
  - pug
- MySQL

## Setup
### Database Setup
```sql
CREATE TABLE IF NOT EXISTS accounts (
  username VARCHAR(255) PRIMARY KEY NOT NULL,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS travelers (
  id INT AUTO_INCREMENT PRIMARY KEY, 
  username VARCHAR(255) NOT NULL, 
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  state VARCHAR(255) NOT NULL,
  country VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone_number VARCHAR(255) NOT NULL,
  people INT NOT NULL,
  status VARCHAR(255), 
  FOREIGN KEY (username) REFERENCES accounts(username) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE        
);
```

#### Database Credentials
- host: `cse-mysql-classes-02.cse.umn.edu`
- port: `3306`
- username: `C4131F25S2U8`
- password: `gopher19`

## Running the App
1. Start the server:
    ```bash
    $ node server.js
    ```
2. Navigate to in a browser:
    ```text
    http://localhost:XXXX/index.html
    ```
3. If database is not set up:
    ```bash
    $ node create-users-table.js
    $ node add-users.js
    ```

## Default Accounts

- **Admin**:
  - username: `admin`
  - password: `admin`

- **Sample User**: 
  - username: `user1`
  - password: `password1`

    See file `temp-users.json` for more sample user accounts

## Account Features

- **Admin**:
  - View trip registrants
  - Edit traveler info
  - Remove travelers from the trip

- **User**: 
  - Register for the trip as a traveler
  - Edit their registration info
  - Delete their account

- **Guest**:
  - Login
  - Create an account

## Pages

| Page | File |
|-------|---------|
| Home Page | `index.html` |
| Sign up |`create-account.html` |
| Login:  |`login.html` |
| Register: | `register.html` |
| Registrants Table | `registrants.html` |
| Update Info (User) | `edit-self.pug` |
| Update Info (Admin) | `edit-traveler.pug` |

## Usage

Instructions start at the home page

### Sign up
- Click the blue "login" button in the top right corner of the screen
- Click the link "Don't have an account?"
- Enter credentials and click "create account"

### Login
- Click the blue "login" button in the top right corner of the screen
- Enter credentials and click "Login"

### Register for a trip
- Scroll to the bottom of the home page and click "Register Now!"
- If you are not logged in it will ask you to login
- Enter traveler information and click "Register"

### Edit traveler information (User)
- User must be registered already and logged in
- Scroll to the bottom of the home page and click "Update Information"
- Edit information and click "Update"

### View registrants
- Admin must be logged in
- Scroll to the bottom of the home page and click "View Registrants"
- Admin can sort the users and confirm the status of travelers

### Edit traveler information (Admin) 
- Navigate to the registrants page
- Click the "Edit" button on the left side of the table that corresponds to the traveler to be edited
- Edit information and click "Update"

### Delete traveler from trip (Admin) 
- Navigate to the registrants page
- Click the "Delete" button on the left side of the table that corresponds to the traveler to be edited

### Sign out
- Must be logged in
- Click the blue "logout" button on the top right of the screen

### Delete account
- Must be logged in (Admin's account can't be deleted)
- Click the red "Delete Account" button on the top right of the screen

### Navigate to the home screen
- Click the "Compass Tours" text on the top left of the screen

## Known Issues
- Routes aren't protected so theoretically you would able to navigate to pages that you couldn't do normally by altering the URL.


