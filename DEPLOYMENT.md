# ConvertIQ Deployment Guide

## 🚀 Deployment Status

✅ **GitHub Repository**: https://github.com/dilshankavishkasampath00/ConvertIQ

## 📋 Deployment Instructions

### Frontend Deployment (Vercel)

#### Option 1: Deploy via Vercel Web UI (Recommended)
1. Go to [Vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository: `dilshankavishkasampath00/ConvertIQ`
4. Select "Import"
5. Configure project settings:
   - **Framework Preset**: Vite
   - **Root Directory**: Select "frontend"
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add Environment Variables:
   - `VITE_API_URL`: Set this to your backend URL (e.g., `https://convertiq-api.herokuapp.com`)
7. Click "Deploy"

#### Option 2: Deploy via Vercel CLI
```bash
cd "g:\react\pdf convert"
npm install -g vercel
vercel login
vercel --prod
```

---

### Backend Deployment Options

The backend requires a Node.js hosting service that can handle file uploads and image processing.

#### Option 1: Deploy to Render (Recommended - Free Tier)
1. Go to [Render.com](https://render.com) and create account
2. Click "New +"  → "Web Service"
3. Connect your GitHub repository
4. Select the ConvertIQ repository
5. Configure:
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Root Directory**: `/` (leave blank)
6. Add Environment Variables:
   - `NODE_ENV`: `production`
7. Select "Create Web Service"
8. Once deployed, copy the URL (e.g., `https://convertiq-api.onrender.com`)
9. Go back to Vercel project settings and update `VITE_API_URL` environment variable

#### Option 2: Deploy to Railway
1. Go to [Railway.app](https://railway.app) and sign in
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your ConvertIQ repository
4. Add a service:
   - Connect from GitHub
   - Select Node environment
5. Configure start command: `cd backend && npm start`
6. Deploy and copy the URL

#### Option 3: Deploy to Heroku (Paid - Free tier removed)
1. Create an account at [Heroku.com](https://heroku.com)
2. Install Heroku CLI
3. Run:
   ```bash
   heroku login
   heroku create convertiq-api
   heroku config:set NODE_ENV=production
   git push heroku main
   ```

---

## 🔗 Environment Variables Setup

### Update Vercel Environment Variable
After deploying your backend, update the Vercel project:

1. Go to Vercel Dashboard
2. Select your ConvertIQ project
3. Settings → Environment Variables
4. Update `VITE_API_URL` with your backend URL:
   ```
   VITE_API_URL=https://your-backend-url.com
   ```
5. Trigger a redeployment

---

## ✅ Verification Checklist

- [ ] Frontend deployed on Vercel (accessible at your Vercel URL)
- [ ] Backend deployed on Render/Railway/Heroku
- [ ] Backend API URL configured in frontend environment variables
- [ ] Test file upload conversion on frontend
- [ ] Verify downloads work correctly

---

## 🐛 Troubleshooting

### Frontend not connecting to backend
- Check that `VITE_API_URL` is correctly set in Vercel environment variables
- Verify backend is running and accessible
- Check browser console for CORS errors

### Backend upload failures
- Ensure backend has sufficient disk space for temp files
- Check backend logs for file processing errors
- Increase timeout limits if processing large files

### Large file issues
- Increase Render/Railway memory allocation
- Add file size limits in backend if needed
- Consider splitting file processing into chunks

---

## 📝 Next Steps

1. Deploy frontend to Vercel
2. Deploy backend to Render or similar service
3. Configure backend URL in frontend environment variables
4. Test the complete workflow
5. Monitor logs for any issues

Your ConvertIQ application will be live once both frontend and backend are deployed!
