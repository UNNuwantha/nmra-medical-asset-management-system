# NMRA Medical Assets & Equipment Lifecycle Management System

A modular MERN starter implementation for managing medical equipment, complaints, maintenance jobs, procurement milestones, spare parts, service agreements, users, divisions, notifications and audit history.

## Technology
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication and role-based access control

## Important deployment note
This is a functional development MVP, not a production-certified government system. Before institutional deployment, obtain NMRA approval for workflows and roles, configure HTTPS and secure hosting, enable database backups, review access permissions, test with representative users, and arrange an independent security review. Do not put real patient or confidential institutional data into a development deployment.

## Requirements
- Node.js 20+
- MongoDB Atlas or local MongoDB
- npm

## Setup (Windows / VS Code)
1. Extract the ZIP.
2. Open the extracted `nmra-medical-assets-system` folder in VS Code.
3. Open a terminal in `backend`:
   ```bash
   npm install
   copy .env.example .env
   ```
4. Edit `backend/.env` and set `MONGODB_URI` to your own MongoDB connection string, a long random `JWT_SECRET`, and an initial admin password.
5. Start the backend:
   ```bash
   npm run dev
   ```
6. Open another terminal in `frontend`:
   ```bash
   npm install
   copy .env.example .env
   npm run dev
   ```
7. Open the Vite URL printed in the terminal (normally `http://localhost:5173`).
8. Sign in using the email and password configured in `backend/.env` as `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Environment
Backend `.env`:
- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/nmra_assets`
- `JWT_SECRET=replace-with-a-long-random-secret`
- `JWT_EXPIRES_IN=1d`
- `ADMIN_NAME=System Administrator`
- `ADMIN_EMAIL=admin@nmra.gov.lk`
- `ADMIN_PASSWORD=Set-A-Strong-Password-Here`
- `CLIENT_ORIGIN=http://localhost:5173`

Frontend `.env`:
- `VITE_API_URL=http://localhost:5000/api`

## Main modules
- Dashboard and summary statistics
- User and division management
- Medical equipment register
- Complaints and maintenance jobs
- Procurement tracking
- Spare parts and accessories
- Service agreements / warranties
- Notifications and audit log
- Search, filtering, status updates and CSV export

## Initial configuration
On the first backend start, the server creates the initial administrator if no user exists. Change the configured password before first use and never commit `.env` files.

## API overview
All protected routes require `Authorization: Bearer <token>`.
- `/api/auth/login`, `/api/auth/me`
- `/api/dashboard`
- `/api/users`
- `/api/divisions`
- `/api/equipment`
- `/api/complaints`
- `/api/jobs`
- `/api/procurement`
- `/api/parts`
- `/api/agreements`
- `/api/notifications`
- `/api/audit`

## Notes for NMRA requirements validation
The included divisions and equipment categories are editable starting data, not an authoritative national directory. Confirm official hospital categories, division names, approval limits, procurement stages, asset-number rules, retention requirements and role assignments with the relevant NMRA divisions before using real records.
