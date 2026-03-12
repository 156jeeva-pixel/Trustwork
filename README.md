# ⛓ TrustWork — Blockchain Freelance Platform
## Complete Setup Guide

---

## 📁 What's Inside This Folder

```
TrustWork/
├── backend/    ← Node.js server (runs on port 5000)
└── frontend/   ← React website (runs on port 3000)
```

---

## ✅ STEP 1 — Install Node.js (one time only)

Go to: **https://nodejs.org**
Download and install the **LTS version**

To verify: open Command Prompt or Terminal and type:
```
node --version
```
You should see something like: v18.x.x or v20.x.x

---

## ✅ STEP 2 — Set Up MongoDB (one time only)

### Option A — MongoDB Atlas (Cloud, FREE, Recommended)

1. Go to: **https://cloud.mongodb.com**
2. Sign up for free
3. Create a free cluster (M0 tier)
4. Click **Connect** → **Drivers** → copy the connection string
5. It looks like: `mongodb+srv://username:password@cluster.mongodb.net/trustwork`
6. Open `backend/.env` and paste it as the MONGO_URI value

### Option B — Local MongoDB

1. Go to: **https://www.mongodb.com/try/download/community**
2. Download and install MongoDB Community Server
3. The .env file already has: `MONGO_URI=mongodb://localhost:27017/trustwork`
4. No changes needed!

---

## ✅ STEP 3 — Start the Backend

Open a terminal in the **TrustWork/backend** folder and run:

```bash
npm install
```
Wait for it to finish (downloads all packages)

```bash
node utils/seed.js
```
This creates test users and sample jobs in your database.
You will see:
```
✅ Connected
🗑️  Cleared old data
✅ Created 7 users and 5 jobs
Test accounts:
  Admin      → admin@trustwork.io      / password123
  Freelancer → rahul@example.com       / password123
  Client     → client@techcorp.com     / password123
```

```bash
npm run dev
```
You will see:
```
✅ MongoDB Connected
🚀 TrustWork Backend running → http://localhost:5000/api
```

⚠️ KEEP THIS TERMINAL OPEN

---

## ✅ STEP 4 — Start the Frontend

Open a **NEW** terminal in the **TrustWork/frontend** folder and run:

```bash
npm install
```
Wait for it to finish (this may take 2-3 minutes the first time)

```bash
npm start
```

The browser will automatically open at **http://localhost:3000** 🎉

---

## 🧪 Test Accounts

| Role       | Email                   | Password    | Goes to...           |
|------------|-------------------------|-------------|----------------------|
| 🔐 Admin   | admin@trustwork.io      | password123 | Admin Dashboard      |
| 👨‍💻 Freelancer | rahul@example.com   | password123 | Freelancer Dashboard |
| 💼 Client  | client@techcorp.com     | password123 | Client Dashboard     |

---

## 🔧 Common Problems & Fixes

**Error: Cannot connect to MongoDB**
→ Check your MONGO_URI in backend/.env file

**Error: Port 5000 already in use**
→ Open backend/.env and change PORT=5000 to PORT=5001

**Error: Cannot find module**
→ Run `npm install` again inside the backend/ folder

**White screen in browser**
→ Press F12 → Console tab → read the red error

**Login says "Invalid credentials"**
→ Run `node utils/seed.js` again inside the backend/ folder

---

## 📡 How Frontend Talks to Backend

The frontend uses `"proxy": "http://localhost:5000"` in package.json.
This means when React calls `/api/jobs`, it automatically goes to the backend.

---

## ⛓ Blockchain (Ethereum Sepolia — For Later)

The app currently simulates blockchain transactions.
To connect real Ethereum:
1. Deploy smart contract with Hardhat
2. Add contract address to backend/.env
3. Connect MetaMask in the frontend

---

Built with: React 18 · Node.js · Express · MongoDB · Socket.io · Ethereum
