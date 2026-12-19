# Sudu Production Dashboard

## Overview

A web-based production order management dashboard built with Vue 3 and Node.js. 
The application allows users to view, create, update, search, and manage production orders.

## Live Demo

**Frontend:** https://sudu-production-dashboard.vercel.app

**Backend API:** https://sudu-production-dashboard.onrender.com/api/orders

## Features

- **Production Order Management** – Create and manage production orders with product names, quantities, and due dates.
- **Order Tracking** – Track production orders through three statuses: Pending, In Progress, and Completed.
- **Status Updates** – Move orders from Pending to In Progress, then to Completed.
- **Dashboard Statistics** – View total orders and breakdowns by production status.
- **Search & Filtering** – Search orders by product name or order ID, and filter by status.
- **Due Date Validation** – Prevent users from selecting past dates when creating orders.
- **Data Persistence** – Store production orders in an SQLite database.
- **Error Handling** – Display error messages when operations encounter problems.
- **Manual Refresh** – Reload the latest production orders from the backend.

## Technology Stack

### Frontend
- **Vue 3** – JavaScript framework for building the user interface.
- **Pinia** – State management.
- **Axios** – HTTP client for API communication.
- **Vite** – Development server and build tool.

### Backend
- **Node.js** – JavaScript runtime.
- **Express 5** – Backend web framework and REST API.
- **SQLite** – Relational database.
- **better-sqlite3** – SQLite database driver.
- **CORS** – Cross-origin resource sharing.
- **dotenv** – Environment variable configuration.

### Testing
- **Vitest** – Frontend testing framework.
- **Vue Test Utils** – Vue component testing utilities.
- **Jest** – Backend testing framework.
- **Supertest** – HTTP endpoint testing.
- **jsdom** – Browser-like environment for frontend tests.

## Project Structure

```text
sudu-production-dashboard/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── stores/
│       ├── App.vue
│       ├── App.test.js
│       ├── main.js
│       └── style.css
│
├── backend/
│   ├── src/
│   │   ├── database/
│   │   │   └── database.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       └── orders.test.js
│
└── README.md
```

## Prerequisites

- Node.js
- npm

## Installation & Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd sudu-production-dashboard
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

## Running the Application

Start the backend server:

```bash
cd backend
npm run dev
```

In a separate terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open the local URL provided by Vite in your browser to access the dashboard.

## Deployment

The application is deployed using the following services:

| Component | Platform | Hosting |
|---|---|---|
| Frontend | Vercel | Vue 3 + Vite |
| Backend | Render | Node.js + Express |
| Database | SQLite | better-sqlite3 |

Both frontend and backend are connected to the same GitHub repository
and configured for automatic deployment when changes are pushed.

### Environment Variables

The frontend uses the following environment variable:

| Variable | Description |
|---|---|
| VITE_API_URL | Base URL of the backend API |

For local development, the Vite proxy forwards API requests
to the local Express server.

## Running Tests

**Backend tests:**
```bash
cd backend
npm test
```

**Frontend tests:**
```bash
cd frontend
npm test
```

## Database

The application uses SQLite with `better-sqlite3`.

The database and `production_orders` table are created automatically when the backend starts.

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| product_name | TEXT | Product name |
| quantity | INTEGER | Order quantity (must be greater than 0) |
| status | TEXT | Order status (defaults to Pending) |
| due_date | TEXT | Production due date |

### Deployment Note

The application uses SQLite with local filesystem storage.

The backend is hosted on Render's free tier, which uses
ephemeral storage. Database changes may be lost when the
service restarts or is redeployed.

The deployed application is intended for demonstration purposes.

## API Documentation

### API Base URLs

**Local:** `http://localhost:3000`

**Production:** `https://sudu-production-dashboard.onrender.com`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Retrieve all production orders |
| POST | `/api/orders` | Create a production order |
| PATCH | `/api/orders/:id` | Update an order's status |

### Create Order Request

```json
{
  "productName": "Product A",
  "quantity": 100,
  "dueDate": "2026-12-25"
}
```

### Update Status Request

```json
{
  "status": "In Progress"
}
```

**Supported statuses:** `Pending`, `In Progress`, `Completed`.

The API validates incoming data and returns appropriate HTTP status codes for successful operations and errors.

## AI Usage Log

**AI Tool Used:** ChatGPT (OpenAI)

AI assistance was used throughout development for the following purposes:

| Area | AI Assistance | How It Was Used |
|---|---|---|
| Backend Development | Guidance on Express API implementation, SQLite integration and data validation. | Reviewed and adapted suggestions to fit the project requirements. |
| Frontend Development | Assistance with Vue 3 components, Pinia state management and UI functionality. | Used suggestions to implement and refine dashboard features. |
| Testing | Assistance with Jest, Supertest and Vitest test cases, including troubleshooting test failures. | Reviewed test suggestions, applied corrections and verified results by running the tests. |
| Documentation | Assistance with README structure, feature descriptions and API documentation. | Reviewed and adjusted the generated content to reflect the actual implementation. |

**Representative Prompt:**

"Help me implement and test a production order management dashboard using Vue 3, Node.js, Express and SQLite. Guide me through the implementation step by step."

**AI Output:** Provided implementation guidance, code suggestions, testing recommendations and documentation drafts.

**Developer Contribution:** AI-generated suggestions were reviewed, adapted and tested before being incorporated into the project. Final implementation decisions and verification were handled by the developer.