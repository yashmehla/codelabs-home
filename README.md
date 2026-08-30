# CodeLABS MERN • Technical & Computing Club Portal

Fullstack MERN application for **CodeLABS** at **JMIT Radaur**.

---

## 🚀 Deployment Instructions for Vercel

1. Push this directory to your GitHub repository under `codelabs-club/<web-repo-name>`.
2. Import repository in **Vercel**.
3. In **Project Settings &rarr; Environment Variables**, add:

| Key | Value |
| :--- | :--- |
| **`MONGODB_URI`** | `mongodb+srv://<username>:<password>@cluster0.mongodb.net/codelabs_db?retryWrites=true&w=majority` |
| **`ADMIN_SECRET_KEY`** | `CodeLABS2026` |
| **`GITHUB_ORG_URL`** | `https://github.com/codelabs-club` |
