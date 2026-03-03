# 🚀 Render Deployment Guide

**Date:** March 3, 2026  
**Platform:** Render.com  
**Service Type:** Web Service (Node.js)

---

## 📋 Prerequisites

Before deploying to Render, ensure you have:

1. ✅ A GitHub account
2. ✅ Your code pushed to a GitHub repository
3. ✅ A Render account (sign up at https://render.com)
4. ✅ MongoDB Atlas account (for cloud database)
5. ✅ Cloudinary account (for image uploads)
6. ✅ Redis Cloud account (optional, for caching)

---

## 🗂️ Step 1: Prepare Your Repository

### 1.1 Create a GitHub Repository

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Attendance system with offline timer"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### 1.2 Verify Required Files

Ensure these files are in your repository:
- ✅ `server.js` - Main server file
- ✅ `package.json` - Dependencies and scripts
- ✅ `.gitignore` - Excludes sensitive files
- ✅ `render.yaml` - Render configuration (created)
- ✅ `.renderignore` - Files to ignore during deployment (created)
- ✅ `.env.example` - Example environment variables

**Important:** Make sure `.env` is in `.gitignore` (it already is!)

---

## 🗄️ Step 2: Set Up MongoDB Atlas (Cloud Database)

### 2.1 Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a new cluster (Free tier is sufficient)

### 2.2 Configure Database Access

1. Go to **Database Access** in left sidebar
2. Click **Add New Database User**
3. Create a user with username and password
4. Set privileges to **Read and write to any database**
5. Click **Add User**

### 2.3 Configure Network Access

1. Go to **Network Access** in left sidebar
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
   - This is needed for Render to connect
4. Click **Confirm**

### 2.4 Get Connection String

1. Go to **Database** in left sidebar
2. Click **Connect** on your cluster
3. Choose **Connect your application**
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `attendance_app`

**Example:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/attendance_app?retryWrites=true&w=majority
```

**Save this connection string - you'll need it for Render!**

---

## ☁️ Step 3: Set Up Cloudinary (Image Storage)

### 3.1 Create Cloudinary Account

1. Go to https://cloudinary.com
2. Sign up for a free account
3. Go to Dashboard

### 3.2 Get Credentials

From your Cloudinary Dashboard, copy:
- **Cloud Name**
- **API Key**
- **API Secret**

**Save these - you'll need them for Render!**

---

## 🔴 Step 4: Set Up Redis Cloud (Optional - for caching)

### 4.1 Create Redis Cloud Account

1. Go to https://redis.com/try-free/
2. Sign up for a free account
3. Create a new database

### 4.2 Get Credentials

From your Redis dashboard, copy:
- **Host** (e.g., redis-xxxxx.cloud.redislabs.com)
- **Port** (e.g., 11769)
- **Username** (usually "default")
- **Password**

**Save these - you'll need them for Render!**

---

## 🚀 Step 5: Deploy to Render

### 5.1 Create New Web Service

1. Go to https://dashboard.render.com
2. Click **New +** button
3. Select **Web Service**
4. Connect your GitHub account (if not already connected)
5. Select your repository

### 5.2 Configure Service

Fill in the following:

**Basic Settings:**
- **Name:** `attendance-server` (or your preferred name)
- **Region:** Choose closest to your users (e.g., Singapore, Mumbai)
- **Branch:** `main` (or your default branch)
- **Root Directory:** Leave empty (unless server.js is in a subdirectory)
- **Environment:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

**Instance Type:**
- Select **Free** (for testing) or **Starter** (for production)

### 5.3 Add Environment Variables

Click **Advanced** and add these environment variables:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_ENV` | `production` | Required |
| `MONGODB_URI` | `mongodb+srv://...` | Your MongoDB Atlas connection string |
| `PORT` | `3000` | Optional (Render sets this automatically) |
| `CLOUDINARY_CLOUD_NAME` | `your_cloud_name` | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | `your_api_key` | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | `your_api_secret` | From Cloudinary dashboard |
| `REDIS_HOST` | `redis-xxxxx.cloud.redislabs.com` | Optional, if using Redis |
| `REDIS_PORT` | `11769` | Optional, if using Redis |
| `REDIS_USERNAME` | `default` | Optional, if using Redis |
| `REDIS_PASSWORD` | `your_redis_password` | Optional, if using Redis |
| `JWT_SECRET` | `your-random-secret-key` | Generate a random string |
| `SESSION_SECRET` | `your-session-secret` | Generate a random string |
| `ALLOWED_ORIGINS` | `*` | Or specific domains for production |

**To generate random secrets:**
```bash
# On Linux/Mac
openssl rand -base64 32

# Or use online generator
# https://randomkeygen.com/
```

### 5.4 Deploy

1. Click **Create Web Service**
2. Render will start building and deploying your app
3. Wait for deployment to complete (usually 2-5 minutes)

---

## ✅ Step 6: Verify Deployment

### 6.1 Check Deployment Status

1. Go to your service dashboard on Render
2. Check the **Logs** tab for any errors
3. Wait for status to show **Live**

### 6.2 Get Your Server URL

Your server will be available at:
```
https://attendance-server.onrender.com
```
(Replace `attendance-server` with your service name)

### 6.3 Test the Server

**Test Health Endpoint:**
```bash
curl https://attendance-server.onrender.com/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-03T...",
  "uptime": 123.45,
  "database": "connected"
}
```

**Test in Browser:**
Open: `https://attendance-server.onrender.com/api/health`

---

## 📱 Step 7: Update Mobile App

### 7.1 Update API URL in App

**In your mobile app, update the server URL:**

**File:** `App.js` (or `config.js`)

```javascript
// OLD (Local)
const API_URL = 'http://192.168.1.6:3000/api/config';
const SOCKET_URL = 'http://192.168.1.6:3000';

// NEW (Render)
const API_URL = 'https://attendance-server.onrender.com/api/config';
const SOCKET_URL = 'https://attendance-server.onrender.com';
```

### 7.2 Update Admin Panel

**File:** `admin-panel/renderer.js`

```javascript
// OLD (Local)
let SERVER_URL = 'http://localhost:3000';

// NEW (Render)
let SERVER_URL = 'https://attendance-server.onrender.com';
```

### 7.3 Rebuild Mobile App

```bash
# Build new APK with updated server URL
cd android
./gradlew assembleRelease
```

---

## 🔧 Step 8: Configure CORS (Important!)

### 8.1 Update ALLOWED_ORIGINS

In Render dashboard, update the `ALLOWED_ORIGINS` environment variable:

**For Development:**
```
*
```

**For Production (Recommended):**
```
https://your-admin-panel-domain.com,https://your-mobile-app-domain.com
```

### 8.2 Restart Service

After updating environment variables, Render will automatically redeploy.

---

## 📊 Step 9: Monitor Your Deployment

### 9.1 Check Logs

1. Go to your service on Render
2. Click **Logs** tab
3. Monitor for errors or issues

**Common Log Messages:**
```
✅ Connected to MongoDB Atlas
🚀 Attendance SDUI Server Running
📍 Database: attendance_app
🌐 Server URL: https://attendance-server.onrender.com
```

### 9.2 Set Up Alerts (Optional)

1. Go to **Settings** tab
2. Scroll to **Notifications**
3. Add email for deployment notifications

---

## 🐛 Troubleshooting

### Issue 1: Deployment Failed

**Check:**
- Build logs for errors
- Ensure `package.json` has correct `start` script
- Verify all dependencies are in `package.json`

**Solution:**
```bash
# Test locally first
npm install
npm start
```

### Issue 2: Database Connection Failed

**Check:**
- MongoDB Atlas IP whitelist (should be 0.0.0.0/0)
- Connection string is correct
- Database user has correct permissions

**Solution:**
- Verify `MONGODB_URI` environment variable
- Test connection string locally

### Issue 3: Server Crashes After Deployment

**Check:**
- Logs for error messages
- Environment variables are set correctly
- MongoDB Atlas is accessible

**Solution:**
- Check Render logs
- Verify all required environment variables

### Issue 4: CORS Errors

**Check:**
- `ALLOWED_ORIGINS` environment variable
- Mobile app is using correct server URL

**Solution:**
- Set `ALLOWED_ORIGINS` to `*` for testing
- Update to specific domains for production

### Issue 5: Free Tier Sleeps After Inactivity

**Problem:**
Render free tier sleeps after 15 minutes of inactivity.

**Solutions:**
1. Upgrade to paid tier ($7/month)
2. Use a service like UptimeRobot to ping your server every 10 minutes
3. Accept the cold start delay (30-60 seconds)

---

## 💰 Pricing

### Render Pricing:
- **Free Tier:** $0/month
  - 750 hours/month
  - Sleeps after 15 min inactivity
  - 512 MB RAM
  - Good for testing

- **Starter Tier:** $7/month
  - Always on
  - 512 MB RAM
  - Good for production

- **Standard Tier:** $25/month
  - 2 GB RAM
  - Better performance

### MongoDB Atlas:
- **Free Tier (M0):** $0/month
  - 512 MB storage
  - Shared CPU
  - Good for small apps

### Cloudinary:
- **Free Tier:** $0/month
  - 25 GB storage
  - 25 GB bandwidth
  - Good for most apps

### Redis Cloud:
- **Free Tier:** $0/month
  - 30 MB storage
  - Good for caching

**Total Cost for Production:**
- Minimum: $7/month (Render Starter + Free tiers)
- Recommended: $7-25/month depending on usage

---

## 🔄 Continuous Deployment

### Auto-Deploy on Git Push

Render automatically deploys when you push to your main branch:

```bash
# Make changes
git add .
git commit -m "Update feature"
git push origin main

# Render will automatically deploy!
```

### Manual Deploy

1. Go to your service on Render
2. Click **Manual Deploy**
3. Select branch
4. Click **Deploy**

---

## 📚 Additional Resources

### Render Documentation:
- https://render.com/docs
- https://render.com/docs/deploy-node-express-app

### MongoDB Atlas:
- https://docs.atlas.mongodb.com/

### Cloudinary:
- https://cloudinary.com/documentation

### Redis Cloud:
- https://redis.com/redis-enterprise-cloud/overview/

---

## ✅ Deployment Checklist

Before going live, verify:

- [ ] MongoDB Atlas configured and accessible
- [ ] Cloudinary credentials added
- [ ] All environment variables set in Render
- [ ] Server deploys successfully
- [ ] Health endpoint returns "ok"
- [ ] Database connection works
- [ ] Mobile app updated with new server URL
- [ ] Admin panel updated with new server URL
- [ ] CORS configured correctly
- [ ] Test login and attendance features
- [ ] Monitor logs for errors

---

## 🎉 Success!

Your server is now deployed on Render!

**Your Server URL:**
```
https://attendance-server.onrender.com
```

**Next Steps:**
1. Update mobile app with new URL
2. Update admin panel with new URL
3. Test all features
4. Monitor logs
5. Set up monitoring/alerts

---

## 📞 Support

**Render Support:**
- https://render.com/docs
- support@render.com

**MongoDB Support:**
- https://www.mongodb.com/docs/atlas/
- MongoDB Community Forums

**Issues:**
- Check Render logs first
- Verify environment variables
- Test locally before deploying

---

**Deployment Date:** March 3, 2026  
**Platform:** Render.com  
**Status:** Ready to Deploy  
**Estimated Time:** 15-30 minutes

---

# 🚀 READY TO DEPLOY!

Follow the steps above to deploy your attendance system to Render.

**Good luck with your deployment!** 🎉
