# Run MedImpact Global on your own computer

## 1. One-time requirements
1. **Node.js 20 or newer (LTS)** – https://nodejs.org (check with `node -v`).
2. **A MongoDB database** – pick ONE:
   - **A. MongoDB on your PC (simplest for testing):** install *MongoDB Community Server* from mongodb.com. On Windows choose "Install MongoDB as a Service" – it then starts automatically. Nothing else to configure; `.env` already points to `mongodb://127.0.0.1:27017/medimpact`.
   - **B. MongoDB Atlas (your existing cloud database):** in Atlas add your current IP under *Network Access*, copy the connection string, and paste it into `MONGODB_URI` in the `.env` file (keep `/medimpact` before the `?`).

## 2. Start it
- **Windows:** double-click **`start-local.bat`**
- **macOS / Linux:** run `./start-local.sh`

The first run installs the packages (internet needed) and loads the starter content into an empty database. Your browser opens at **http://localhost:3000**.

| | |
|---|---|
| Website | http://localhost:3000 |
| Admin panel | http://localhost:3000/admin/ |
| Health check | http://localhost:3000/healthz |
| Admin login | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from the `.env` file |

Stop the server with **Ctrl+C** in the window.

## 3. Using it
- **Careers:** Admin → *Careers – Job Openings* → *+ Add* → fill the title → **Upload document** → Save.
- **Downloads:** Admin → *Downloads* → *+ Add* → upload the file → Save. Delete the row to remove it.
- **Life Membership:** Admin → *Life Membership Categories* (fees) and *Life Membership* (text, card photo, default application form).

## 4. If something goes wrong
| Message / symptom | Fix |
|---|---|
| "Could not reach MongoDB" | MongoDB isn't running (option A: start the *MongoDB* service) or `MONGODB_URI` is wrong / your IP isn't allowed in Atlas (option B). |
| "Node.js is not installed" | Install Node LTS, then run the start file again. |
| Port 3000 already in use | Change `PORT` in `.env` (and use that port in the address). |
| Can't log in to the admin | Use the email/password from `.env`. If your database already had an admin, use that admin's own login instead. |
| Contact form says it couldn't send | Email (SMTP) isn't set up locally – optional; fill `SMTP_*` in `.env` or in Admin → Email (SMTP). |

## 5. Before going live
The `.env` here is for **local use only** (`NODE_ENV=development`). For a real deployment follow `DEPLOYMENT.md`: new secrets, `NODE_ENV=production`, HTTPS.
