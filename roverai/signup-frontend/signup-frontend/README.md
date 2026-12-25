# Signup frontend

React 18 + Vite + Bootstrap 5 frontend. UI is kept in `SignupView.jsx` / `WelcomeView.jsx`; page components own state, validation and event handlers; API calls live in `src/actions/authActions.js`.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- Running backend at `http://localhost:5000`

## Run
```bash
cp .env.example .env
# Set VITE_API_BASE_URL if your backend is not at http://localhost:5000
npm install
npm run dev
```
Open http://localhost:5173. Production build: `npm run build`.

## Availability behavior
Username and email are checked on blur after client-side format validation. A request sequence guard prevents an older response from overwriting a newer field value. The form also rechecks both values before submitting. These checks improve feedback only: a value can be claimed between checking and submitting, so the backend handles HTTP 409 responses from MySQL's unique indexes.

## API contract
- `POST /api/auth/check-username` `{ "username": "rohit123" }`
- `POST /api/auth/check-email` `{ "email": "rohit@example.com" }`
- `POST /api/auth/signup` `{ "username": "rohit123", "email": "rohit@example.com", "password": "Password@123", "confirmPassword": "Password@123" }`
