# ⚡ Render Deployment - Quick Start

**Time Required:** 15-30 minutes

---

## 🚀 Quick Steps

### 1. Push to GitHub (5 minutes)

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### 2. Set Up MongoDB Atlas (5 minutes)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster (Free tier)
4. Add database user
5. Allow access from anywhere (0.0.0.0/0)
6. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/attendance_app
   ```

### 3. Get Cloudinary Credentials (2 minutes)

1. Go to https://cloudinary.com
2. Sign up
3. Copy from dashboard:
   - Cloud Name
   - API Key
   - API Secret

### 4. Deploy on Render (10 minutes)

1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect GitHub repository
4. Configure:
   - **Name:** `attendance-server`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free (or Starter for production)

5. Add Environment Variables:
   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://...
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   JWT_SECRET=random-secret-key
   SESSION_SECRET=random-session-secret
   ALLOWED_ORIGINS=*
   ```

6. Click **Create Web Service**

### 5. Update Mobile App (5 minutes)

**In App.js:**
```javascript
// Change from:
const API_URL = 'http://192.168.1.6:3000/api/config';
const SOCKET_URL = 'http://192.168.1.6:3000';

// To:
const API_URL = 'https://YOUR-SERVICE-NAME.onrender.com/api/config';
const SOCKET_URL = 'https://YOUR-SERVICE-NAME.onrender.com';
```

**In admin-panel/renderer.js:**
```javascript
// Change from:
let SERVER_URL = 'http://localhost:3000';

// To:
let SERVER_URL = 'https://YOUR-SERVICE-NAME.onrender.com';
```

### 6. Test (3 minutes)

```bash
# Test health endpoint
curl https://YOUR-SERVICE-NAME.onrender.com/api/health

# Should return:
# {"status":"ok","database":"connected"}
```

---

## ✅ Done!

Your server is now live at:
```
https://YOUR-SERVICE-NAME.onrender.com
```

---

## 🐛 Quick Troubleshooting

**Deployment Failed?**
- Check Render logs
- Verify `package.json` has `"start": "node server.js"`

**Database Connection Failed?**
- Check MongoDB Atlas IP whitelist (0.0.0.0/0)
- Verify connection string in environment variables

**CORS Errors?**
- Set `ALLOWED_ORIGINS=*` in Render environment variables

**Server Sleeps (Free Tier)?**
- Upgrade to Starter ($7/month) for always-on
- Or accept 30-60 second cold start

---

## 📚 Full Guide

For detailed instructions, see: `RENDER_DEPLOYMENT_GUIDE.md`

---

**Quick Start Date:** March 3, 2026  
**Platform:** Render.com  
**Status:** Ready to Deploy
