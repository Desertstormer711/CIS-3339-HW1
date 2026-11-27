# CIS 3339 Homework 1: Student Management

A full-stack student, course, and enrollment manager built with Vue 3 Composition API, Vue Router, Pinia, Express, and MongoDB Community Edition.

## Requirements

- Node.js 20.19+ or 22.12+ with npm
- MongoDB Community Edition running locally
- A modern web browser

The application uses MongoDB Community Edition on the local machine. It does not need MongoDB Atlas, cloud credentials, or another external database service.

## Configure MongoDB

The application reads its environment variables from the submitted [`backend/.env`](./backend/.env):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

Install MongoDB Community Edition from the [official MongoDB download page](https://www.mongodb.com/try/download/community). On Windows, select the option to install MongoDB as a Windows service. The service normally starts automatically. If it is stopped, open PowerShell as Administrator and run:

```powershell
Start-Service MongoDB
Get-Service MongoDB
```

The second command should show the service as `Running`. No database, collections, indexes, seed records, or migrations need to be created manually. The backend connects to the configured database and initializes the collections and indexes during startup.

## Install, build, and run

Run these commands from the project root (the directory containing this README):

```powershell
npm install
npm run build
npm start
```

Open **http://localhost:3000** in a browser. Express serves the Vue production build and REST API on the same origin. Refreshing `/students`, `/courses`, or `/enrollments` opens the correct view.

## Development server

For frontend development, start the backend in one terminal:

```powershell
npm start
```

Then start Vite in another terminal from the project root:

```powershell
npm run dev --workspace=frontend
```

Open **http://localhost:5173**. Vite proxies `/api` requests to the Express server on port 3000.

## Features

- Add, search, view, and delete students
- Add, list, and delete courses
- Enroll students in courses and view course rosters
- Prevent duplicate student IDs, course IDs, and enrollments
- Remove a student's or course's enrollments when that record is deleted
- Provide validation, loading, success, empty, and error feedback
- Store all application records in MongoDB rather than local JSON files

