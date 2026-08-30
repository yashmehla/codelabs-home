# CodeLABS • MERN Full-Stack Application
Official Technical & Computing Club of Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, Haryana.

## 🚀 Architecture
- **Frontend**: React 18 + Vite + React Router v6 + Quill Rich Text + Canvas Cyber Laser Matrix
- **Backend**: Node.js + Express + Mongoose + CORS + Dotenv
- **Database**: MongoDB Atlas (`REDACTED_USER`)
- **GitHub Org**: [https://github.com/codelabs-club](https://github.com/codelabs-club)

---

## 🛠️ How to Run Locally

### 1. Start Express Backend
```bash
cd server
npm install
node seed.js     # Seeds initial articles and members into MongoDB
npm run dev      # Runs Express on port 5000
```

### 2. Start React Frontend
```bash
cd client
npm install
npm run dev      # Runs React Vite SPA on port 5173
```

Open `http://localhost:5173` in your browser.
Admin portal: `http://localhost:5173/admin` (Password: `CodeLABS2026`)
