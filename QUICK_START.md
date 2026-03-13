# 🎯 Quick Start - Deploy ConvertIQ

## 1️⃣ Deploy Frontend to Vercel (2 minutes)

### Easy Way - Click the button below
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdilshankavishkasampath00%2FConvertIQ&env=VITE_API_URL&envDescription=Backend%20API%20URL&envLink=https%3A%2F%2Fgithub.com%2Fdilshankavishkasampath00%2FConvertIQ%2Fblob%2Fmain%2FDEPLOYMENT.md)

### Manual Way
1. Visit: https://vercel.com/new
2. Import your GitHub repository
3. Select "frontend" as root directory
4. Add environment variable `VITE_API_URL`
5. Deploy!

---

## 2️⃣ Deploy Backend to Render (5 minutes)

### Steps:
1. Visit: https://render.com/new
2. Create new Web Service
3. Connect your GitHub repo
4. Set these values:
   ```
   Build Command:  cd backend && npm install
   Start Command:  cd backend && npm start
   ```
5. Deploy!
6. Copy your Render URL (looks like: `https://xxx.onrender.com`)

---

## 3️⃣ Connect Frontend to Backend

1. Open Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add/Update `VITE_API_URL` with your Render URL:
   ```
   VITE_API_URL=https://your-render-url.onrender.com
   ```
3. Vercel will automatically redeploy!

---

## ✅ You're Done!

Your ConvertIQ app is now live and ready to convert files! 🎉

**Frontend URL**: Your Vercel URL (e.g., https://convertiq.vercel.app)
**Backend API**: Your Render URL

---

## 📱 Project Links

- **GitHub**: https://github.com/dilshankavishkasampath00/ConvertIQ
- **Deployment Details**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Frontend**: React + Vite
- **Backend**: Express.js Node.js

Enjoy! 🚀
