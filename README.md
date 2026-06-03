````markdown
# Disaster Management System

## Project Description

The Disaster Management System is a web-based platform designed to facilitate communication and coordination between disaster victims, volunteers, and administrators during emergency situations. The system allows victims to report disasters, volunteers to view and respond to active disaster reports, and administrators to monitor, manage, and update disaster cases.

The project aims to improve disaster response efficiency by providing a centralized platform for reporting incidents, coordinating relief efforts, and tracking disaster statuses.

---

## Features

### Authentication & Authorization
- User registration and login using JWT authentication.
- Role-based access control:
  - Victim
  - Volunteer

### Victim Features
- Report a disaster.
- View personal disaster reports.
- Track the status of submitted reports.

### Volunteer Features
- View active disaster reports.
- Respond to disaster requests.
- View personal response history.

### General Features
- Secure API endpoints using JWT.
- MySQL database integration.
- RESTful API architecture.
- Responsive frontend interface.

---

## Technologies Used

### Frontend
- React.js
- React Router DOM
- Axios
- CSS

### Backend
- Node.js
- Express.js
- JWT (JSON Web Tokens)
- bcrypt.js
- CORS
- dotenv

### Database
- MySQL
- MySQL Workbench

### Development Tools
- Visual Studio Code
- Thunder Client
- Git & GitHub

---

# Project Structure

```text
disaster-management/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
└── README.md
````

---

# Frontend Setup Instructions

### 1. Navigate to frontend folder

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the frontend server

```bash
npm run dev
```

### 4. Frontend URL

```text
http://localhost:5173
```

---

# Backend Setup Instructions

### 1. Navigate to backend folder

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create environment file

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=disaster_management

JWT_SECRET=your_secret_key
```

### 4. Start backend server

```bash
npm start
```

or

```bash
node server.js
```

### 5. Backend URL

```text
http://localhost:5000
```

---

# Database Setup Instructions

### 1. Open MySQL Workbench

Connect to your local MySQL server.

### 2. Create Database

```sql
CREATE DATABASE disaster_management;
```

### 3. Select Database

```sql
USE disaster_management;
```

### 4. Create Required Tables

Run the SQL schema scripts provided in the project to create:

* users
* disasters
* responses

tables.

### 5. Verify Database Connection

Ensure the credentials in the `.env` file match your MySQL Workbench configuration.

---

# Environment Variables

Create a `.env` file inside the backend folder and add:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=disaster_management

JWT_SECRET=your_secret_key
```

### Variable Description

| Variable    | Description                            |
| ----------- | -------------------------------------- |
| PORT        | Backend server port                    |
| DB_HOST     | MySQL host address                     |
| DB_USER     | MySQL username                         |
| DB_PASSWORD | MySQL password                         |
| DB_NAME     | Database name                          |
| JWT_SECRET  | Secret key used for JWT authentication |

---

# How to Run the Project

## Step 1: Clone the Repository

```bash
git clone <repository-url>
```

## Step 2: Open the Project

```bash
cd disaster-management
```

## Step 3: Setup Database

* Open MySQL Workbench.
* Create the database.
* Execute the required SQL scripts.

## Step 4: Configure Environment Variables

Create the `.env` file in the backend folder and update database credentials.

## Step 5: Start Backend

```bash
cd backend
npm install
npm start
```

Backend should start on:

```text
http://localhost:5000
```

## Step 6: Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend should start on:

```text
http://localhost:5173
```

## Step 7: Access the Application

Open your browser and visit:

```text
http://localhost:5173
```

---

# API Endpoints

## Authentication

| Method | Endpoint         | Description         |
| ------ | ---------------- | ------------------- |
| POST   | /api/auth/signup | Register a new user |
| POST   | /api/auth/login  | User login          |

## Disaster Management

| Method | Endpoint                  | Description                |
| ------ | ------------------------- | -------------------------- |
| POST   | /api/disasters            | Create disaster report     |
| GET    | /api/disasters/my         | View user's reports        |
| GET    | /api/disasters/active     | View active disasters      |
| GET    | /api/disasters/all        | View all disasters (Admin) |
| PUT    | /api/disasters/:id/status | Update status (Admin)      |
| DELETE | /api/disasters/:id        | Delete report (Admin)      |

## Responses

| Method | Endpoint          | Description             |
| ------ | ----------------- | ----------------------- |
| POST   | /api/responses    | Respond to disaster     |
| GET    | /api/responses/my | View personal responses |

---

# Future Enhancements

* Real-time notifications.
* GIS and map integration.
* Disaster severity prediction using Machine Learning.
* Mobile application support.
* Email and SMS alerts.
* File and image uploads for disaster reports.

---

# Author

**Hassnain Ali Shah**

Bachelor of Science in Computer Science
Sukkur IBA University

```
Feel Free to use my Project.

```
