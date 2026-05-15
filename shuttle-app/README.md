# University Shuttle System

A live on-demand shuttle booking and dispatcher system for university off-campus apartments.

## What this does
- **Students** submit ride requests from any browser or phone
- **Dispatcher** sees all requests live, grouped by apartment route, with automatic vehicle recommendation
- **Database** saves all requests persistently — data survives server restarts

---

## Deploy to Railway (step by step)

### Step 1 — Create accounts (free)
1. Go to https://github.com and create a free account if you don't have one
2. Go to https://railway.app and sign up using your GitHub account

### Step 2 — Put these files on GitHub
1. On GitHub, click the **+** button → **New repository**
2. Name it `university-shuttle` → click **Create repository**
3. On your computer, open a terminal in this folder and run:
   ```
   git init
   git add .
   git commit -m "Initial shuttle app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/university-shuttle.git
   git push -u origin main
   ```
   (Replace YOUR_USERNAME with your GitHub username)

### Step 3 — Deploy on Railway
1. Go to https://railway.app/dashboard
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `university-shuttle` repository
4. Railway will start building automatically — wait about 2 minutes

### Step 4 — Add a database
1. In your Railway project, click **+ New** → **Database** → **PostgreSQL**
2. Click on your app service → go to **Variables** tab
3. Click **+ Add Variable Reference** → select `DATABASE_URL` from your PostgreSQL service
4. Railway will automatically restart your app with the database connected

### Step 5 — Get your live URL
1. Click on your app service → **Settings** tab → **Networking**
2. Click **Generate Domain** — you'll get a URL like `shuttle-app.up.railway.app`
3. Share `https://your-url.up.railway.app` with students for booking
4. Share `https://your-url.up.railway.app` with dispatcher (they click the Dispatcher tab)

---

## Customizing your apartment names

Open `public/index.html` and find the two `<select>` sections with apartment names.
Update them to match your actual apartment complexes.

Also open `server.js` — the vehicle logic is already set:
- 1–6 students → Minivan / SUV
- 7–20 students → Minibus  
- 21+ students → Coach bus

---

## Files in this project

```
shuttle-app/
├── server.js          ← Backend (handles requests, database, dispatch)
├── package.json       ← Node.js dependencies
├── railway.toml       ← Railway deployment config
├── .gitignore
└── public/
    └── index.html     ← Full frontend (student form + dispatcher dashboard)
```

---

## Tech stack
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (provided free by Railway)
- **Frontend**: Plain HTML/CSS/JS (no frameworks needed)
- **Hosting**: Railway (free tier available)
