#!/usr/bin/env bash
# One-command local start for macOS / Linux
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Node.js is not installed. Get the LTS version from https://nodejs.org"; exit 1; }
[ -f .env ] || { cp .env.example .env; echo "Created .env - edit MONGODB_URI and JWT_SECRET, then run this again."; exit 1; }
[ -d node_modules ] || npm install --omit=dev || exit 1
echo "Preparing the database (safe to repeat) ..."
node database/seed/seed.js || { echo "Could not reach MongoDB - is it running, and is MONGODB_URI in .env correct?"; exit 1; }
echo "Website: http://localhost:3000   Admin: http://localhost:3000/admin/   (Ctrl+C to stop)"
exec npm start
