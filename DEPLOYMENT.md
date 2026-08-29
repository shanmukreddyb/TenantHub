# TenantHub Cloud Deployment Guide (Render + Vercel + MongoDB Atlas)

This guide walks you through deploying **TenantHub** into production:
- **Backend:** Spring Boot on [Render](https://render.com) (Docker Web Service)
- **Frontend:** React + Vite on [Vercel](https://vercel.com)
- **Database:** [MongoDB Atlas](https://cloud.mongodb.com) (M0/Serverless Cluster)

---

## 📋 Pre-Deployment Checklist

1. [x] MongoDB Atlas cluster is active with IP Access List set to `0.0.0.0/0` (Allow Access from Anywhere).
2. [x] Dockerfile created at [backend/Dockerfile](file:///c:/Users/nymis/OneDrive/Desktop/TenantHub/backend/Dockerfile).
3. [x] Vercel routing configured at [frontend/vercel.json](file:///c:/Users/nymis/OneDrive/Desktop/TenantHub/frontend/vercel.json).
4. [x] Git repository pushed to GitHub.

---

## 🚀 Step 1: Push Code to GitHub

From your project root, run:

```bash
git init
git add .
git commit -m "feat: complete multi-tenant SaaS with Spring Boot backend, React frontend and deployment configs"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TenantHub.git
git push -u origin main
```

*(Note: `.gitignore` protects all local `.env` and secret files).*

---

## ☁️ Step 2: Deploy Backend to Render

1. Log in to [Render](https://dashboard.render.com/).
2. Click **New +** → **Web Service**.
3. Connect your GitHub repository `TenantHub`.
4. Configure service settings:
   - **Name:** `tenanthub-backend`
   - **Region:** Any (e.g. *Singapore / Frankfurt / Oregon*)
   - **Branch:** `main`
   - **Root Directory:** *(leave blank)*
   - **Runtime:** `Docker`
   - **Docker Context:** `backend`
   - **Docker Command / Dockerfile Path:** `backend/Dockerfile`
   - **Instance Type:** `Free`
5. Under **Environment Variables**, add the following 5 variables:

| Key | Value | Notes |
| :--- | :--- | :--- |
| `PORT` | `8080` | Required by Spring Boot container |
| `MONGODB_URI` | `mongodb+srv://shanmukreddybrahmadevuni_db_user:mFxczjIglLmTtbDP@cluster0.slsn6zh.mongodb.net/tenanthub?retryWrites=true&w=majority&appName=Cluster0` | Production Atlas connection string |
| `JWT_SECRET` | `VGVuYW50SHViU3VwZXJTZWNyZXRKd3RLZXkyMDI2IUAjJCVeJiooKV8rQUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVphYmNkZWZnaGlq` | 256-bit Base64 signing key |
| `SUPER_ADMIN_EMAIL` | `superadmin@tenantsaas.com` | Seed admin email |
| `SUPER_ADMIN_PASSWORD` | `SuperAdmin@123` | Seed admin initial password |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` *(Update with Vercel URL in Step 4)* | Allowed CORS frontend origins |

6. Click **Create Web Service**.
7. Wait ~2-3 minutes for the Docker container to build and start.
8. Test the live health check in your browser:
   `https://tenanthub-backend.onrender.com/api/health`
   *(Response should be `{"status":"UP","service":"TenantHub API",...}`)*

---

## 🌐 Step 3: Deploy Frontend to Vercel

1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New…** → **Project**.
3. Import your GitHub repository `TenantHub`.
4. In the configuration screen:
   - **Framework Preset:** `Vite`
   - **Root Directory:** Click **Edit** and choose `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. Expand **Environment Variables** and add:

| Key | Value |
| :--- | :--- |
| `VITE_API_URL` | `https://tenanthub-backend.onrender.com` *(Use your exact Render URL from Step 2)* |

6. Click **Deploy**.
7. Once deployment finishes, Vercel will give you a live URL, e.g.:
   `https://tenanthub.vercel.app`

---

## 🔗 Step 4: Finalize CORS Configuration

1. Copy your live Vercel frontend URL (e.g. `https://tenanthub.vercel.app`).
2. Go back to your **Render Dashboard** → `tenanthub-backend` → **Environment**.
3. Update `CORS_ALLOWED_ORIGINS` to include both your local and production URLs:
   ```text
   https://tenanthub.vercel.app,http://localhost:5173
   ```
4. Render will automatically redeploy with the updated CORS policy in ~30 seconds.

---

## ✅ Step 5: Live Verification & Testing

1. Open your live Vercel URL: `https://tenanthub.vercel.app/login`
2. **Test Super Admin:**
   - Email: `superadmin@tenantsaas.com`
   - Password: `SuperAdmin@123`
   - Verify global stats and organizations view.
3. **Test Organization Admin:**
   - Click **Create your workspace** (`/register`) to register a new company (e.g. *Apex Digital*).
   - Add employees and create/assign tasks.
4. **Test Employee:**
   - Log in with the employee credentials set by the Org Admin.
   - Update task status from `PENDING` → `IN_PROGRESS` → `COMPLETED` and add submission links.

🎉 **Your Multi-Tenant SaaS Workspace Management System is now live in production!**
