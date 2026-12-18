# Real-Time Fraud Detection • React dashboard

Place this folder alongside the Spring Boot pom.xml. Use Node 22.12+ and npm.

```sh
cd frontend
npm ci
npm run dev
```

Open the address printed by Vite. Run `npm test` for rule tests and `npm run build` for a production build.

## Demo

With no API configured, the dashboard uses fictional transactions and browser local storage. Enter USR-555, 10000 and IN, then select Flagged. Try XX or submit three transactions for the same user within two minutes. Only the third and subsequent qualifying transactions trigger the burst rule. Use fictional data only.

## Spring Boot integration

Copy .env.example to .env.local, set the full endpoint below to your actual controller route and restart Vite.

```ini
VITE_TRANSACTIONS_URL=http://localhost:8080/api/transactions
```

Allow GET and JSON POST from the Vite origin in your backend, or use a same-origin proxy. Keep credentials out of VITE variables. Adjust src/api.js to match your controller if the paths, field names or response format differ.

POST sends an INR amount in rupees and expects a 2xx response.

```json
{"userId":"USR-555","amount":10000,"country":"IN"}
```

GET should return an array with unique IDs, ISO timestamps and server-side fraud decisions.

```json
[{"id":"TX-001","userId":"USR-555","amount":10000,"country":"IN","timestamp":"2026-12-18T09:00:00Z","fraud":true,"reason":"High amount"}]
```

The UI polls every five seconds after each response. Kafka processing may delay an alert. Totals cover the returned array. Failed reads retain the last results and display a warning. The demo rules are disabled in API mode.
