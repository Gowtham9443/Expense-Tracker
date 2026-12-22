# 💰 Daily Expense Tracker

Track income, expenses, savings, loans, bike services and money shared with friends, all in one place.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)

## 📑 Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [How It Connects](#-how-it-connects)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Deployment](#-deployment)

## ✨ Features

### Money management
- Income, expenses (18 icon categories) and savings, where **balance = income − expenses − savings**
- Expenses grouped by day with daily totals
- Donut chart by category and daily spending bars
- Month navigation and search

### Loans and bike service
- Loans with automatic EMI calculation, payment history, remaining balance and next EMI date
- Service log for each bike, with next-due reminders by date and km
- Optionally add EMI payments and bike services to expenses (edits and deletes stay in sync)

### Friends ledger
- Record money given or taken, with repayments that reduce the amount
- Balance per friend and one-click settle up
- Optional link to your own balance

### Reminders
- Dashboard card and tab badges for money to collect, money to pay back and loan EMIs
- Status for overdue, due today and due soon
- One-tap WhatsApp message to a friend

### Personalisation and export
- Email login and a profile with currency and monthly budget
- Seven palettes (Sunset, Indigo, Ocean, Forest, Berry, Teal, Graphite), each with light and dark mode
- Download as PDF, Excel, CSV or JSON (PDF and Excel use your chosen colour)

### Mobile friendly
- Bottom tab bar, summary first, and a **+** button that jumps to the form
- Compact category picker and short chart legend

## 🛠 Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | HTML, CSS, JavaScript (ES modules)      |
| Backend  | Node.js, Express (REST API)             |
| Database | MongoDB                                 |
| Auth     | JWT                                     |

## 🚀 Getting Started

The frontend and backend are two separate apps that talk over HTTP.

### Prerequisites
- Node.js and npm
- A MongoDB connection string (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd expense-tracker
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

| Variable        | Description                                          |
|-----------------|------------------------------------------------------|
| `MONGODB_URI`   | MongoDB connection string                            |
| `JWT_SECRET`    | Long random string used to sign login tokens         |
| `CLIENT_ORIGIN` | Frontend address(es), comma-separated                |

> ⚠️ Never commit your `.env` file.

### 3. Start the API (terminal 1)

```bash
# inside backend/
npm install
npm start
```

The API runs on port `3000`. Check it at `http://localhost:3000/api/health`.

### 4. Start the website (terminal 2)

```bash
# from the project root
cd frontend
npm start
```

Open **http://localhost:5173**.

## 🔌 How It Connects

| File                 | Role                                                                 |
|----------------------|----------------------------------------------------------------------|
| `frontend/config.js` | Holds `API_URL` (default `http://localhost:3000/api`)                |
| `frontend/js/api.js` | The only file that calls the backend; attaches the login token       |
| `backend/server.js`  | Allows the frontend's origin through CORS, based on `CLIENT_ORIGIN`  |

## 📁 Project Structure

```
expense-tracker/
├── backend/                 # REST API (port 3000)
│   ├── server.js
│   ├── routes/              # auth, expenses, income, savings, bike, loans,
│   │                        # friends, reminders, export
│   ├── models/              # User, Expense, Income, Saving, BikeService, Loan,
│   │                        # LoanPayment, Friend, FriendEntry
│   ├── middleware/          # auth (JWT check)
│   └── utils/               # wrap, dates, loanMath (EMI), linkedExpense,
│                            # friendMath, friendLink, report (PDF/Excel/CSV/JSON)
└── frontend/                # Static site (port 5173)
    ├── index.html
    ├── config.js
    ├── server.js            # Static dev server
    ├── css/                 # base (default palette), palettes (others + picker),
    │                        # auth, layout, dashboard, profile
    └── js/                  # main, api, state, utils, events, theme, palette, auth,
                             # profile, panel, dashboard, charts, expenses, income,
                             # saving, bike, loans, friends, reminders, nav, icons,
                             # export, toolbar
```

## 📡 API Reference

Base URL: `http://localhost:3000/api`

All endpoints need a login token except **register**, **login** and **health**.

### Auth

| Method     | Endpoint         | Description             |
|------------|------------------|-------------------------|
| `POST`     | `/auth/register` | Create an account       |
| `POST`     | `/auth/login`    | Log in                  |
| `GET, PUT` | `/auth/me`       | View or update profile  |
| `PUT`      | `/auth/password` | Change password         |

### Income and expenses

| Method        | Endpoint                             | Description                |
|---------------|--------------------------------------|----------------------------|
| `GET`         | `/income?month=YYYY-MM`              | List income for a month    |
| `POST`        | `/income`                            | Add income                 |
| `POST`        | `/income/copy-salary`                | Copy salary entry          |
| `PUT, DELETE` | `/income/:id`                        | Update or delete income    |
| `GET`         | `/expenses?month=YYYY-MM&category=`  | List expenses              |
| `GET`         | `/expenses/summary`                  | Expense summary            |
| `POST`        | `/expenses`                          | Add an expense             |
| `PUT, DELETE` | `/expenses/:id`                      | Update or delete expense   |

### Savings, bike services and loans

| Method        | Endpoint                    | Description                   |
|---------------|-----------------------------|-------------------------------|
| `GET, POST`   | `/savings`                  | List or add savings           |
| `PUT, DELETE` | `/savings/:id`              | Update or delete a saving     |
| `GET, POST`   | `/bike-services`            | List or add services          |
| `PUT, DELETE` | `/bike-services/:id`        | Update or delete a service    |
| `GET, POST`   | `/loans`                    | List or add loans             |
| `PUT, DELETE` | `/loans/:id`                | Update or delete a loan       |
| `POST`        | `/loans/:id/payments`       | Record an EMI payment         |
| `DELETE`      | `/loans/:id/payments/:pid`  | Delete a payment              |

### Friends, reminders and export

| Method        | Endpoint               | Description               |
|---------------|------------------------|---------------------------|
| `GET`         | `/friends`             | List friends              |
| `POST`        | `/friends/entries`     | Add an entry              |
| `PUT, DELETE` | `/friends/entries/:id` | Update or delete an entry |
| `PUT`         | `/friends/:id`         | Rename a friend           |
| `DELETE`      | `/friends/:id`         | Delete a friend           |
| `GET`         | `/reminders`           | List reminders            |
| `GET`         | `/export`              | Download data             |

Export query: `?format=pdf|xlsx|csv|json&scope=month|year|all&month=YYYY-MM`

### Health

| Method | Endpoint  | Description  |
|--------|-----------|--------------|
| `GET`  | `/health` | Health check |

## 🌐 Deployment

1. Deploy `backend/` to a Node.js host and set the environment variables.
2. Set `API_URL` in `frontend/config.js` to the deployed API (including `/api`).
3. Host `frontend/` on any static host.
4. Add the frontend address to `CLIENT_ORIGIN`.
