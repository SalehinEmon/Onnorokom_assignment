# Student Course Management System

This project consists of a **.NET Core** backend API and an **Angular** frontend application.

## Tech Stack

* **Backend:** .NET Core Web API
* **Frontend:** Angular
* **Database:** PostgreSQL
* **Cache:** Redis

## Getting Started

### 1. Backend Setup & Run

1. Open `backend/StudentCourseAPI/appsettings.json` and update the connection strings for your local **PostgreSQL** and **Redis** instances:
   * `postgresSQLConnecion`
   * `RedisConnection`

2. Navigate to the backend project directory in PowerShell or Command Prompt:
   ```bash
   cd backend/StudentCourseAPI
   ```

3. Run the API:
   ```bash
   dotnet run
   ```

The backend API will start at `http://localhost:8080`.

#### CORS Configuration

By default, the backend CORS policy is configured to allow requests from `http://localhost:4200` for local development. If you run the frontend on a different port or deploy it to another domain, make sure to update the allowed origins in the backend CORS settings accordingly.

### 2. Frontend Setup & Run

1. Navigate to the frontend directory in PowerShell or Command Prompt:
   ```bash
   cd frontend
   ```

2. Start the Angular development server:
   ```bash
   ng serve
   ```

3. Open your browser and go to `http://localhost:4200/` to use the application.

#### Changing the API Base URL

By default, the frontend connects to `http://localhost:8080`. If you need to change the backend URL, update the base URL in both of the following files:

* `frontend/src/environments/environment.ts`
* `frontend/src/environments/environment.development.ts`