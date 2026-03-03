# ⚡ Quick Setup: Render + Local MongoDB

**Time:** 10-15 minutes

---

## 🚀 Quick Steps

### 1. Install ngrok (2 minutes)

1. Download: https://ngrok.com/download
2. Extract to `C:\ngrok`
3. Sign up: https://ngrok.com
4. Get auth token from dashboard

### 2. Configure ngrok (1 minute)

```bash
cd C:\ngrok
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### 3. Configure MongoDB (3 minutes)

**Edit file:** `C:\Program Files\MongoDB\Server\7.0\bin\mongod.cfg`

**Change:**
```yaml
net:
  bindIp: 127.0.0.1
```

**To:**
```yaml
net:
  bindIp: 0.0.0.0
```

**Restart MongoDB:**
```bash
# Run as Administrator
net stop MongoDB
net start MongoDB
```

### 4. Start ngrok (1 minute)

```bash
cd C:\ngrok
ngrok tcp 27017
```

**Copy the forwarding address:**
```
Forwarding: tcp://0.tcp.ngrok.io:12345 -> localhost:27017
```

Your MongoDB URI:
```
mongodb://0.tcp.ngrok.io:12345/attendance_app
```

### 5. Deploy to Render (5 minutes)

1. Push code to GitHub
2. Go to https://dashboard.render.com
3. Create Web Service
4. Add environment variable:
   ```
   MONGODB_URI=mongodb://0.tcp.ngrok.io:12345/attendance_app
   ```
5. Deploy!

### 6. Test (1 minute)

```bash
curl https://YOUR-SERVICE.onrender.com/api/health
```

---

## ⚠️ Important

- **Keep ngrok running 24/7**
- **Keep your PC on 24/7**
- **Keep MongoDB running**

---

## 🔒 Add Security (Optional)

**Enable MongoDB authentication:**

```bash
mongosh

use admin
db.createUser({
  user: "admin",
  pwd: "YOUR_STRONG_PASSWORD",
  roles: ["root"]
})
```

**Update connection string:**
```
mongodb://admin:YOUR_STRONG_PASSWORD@0.tcp.ngrok.io:12345/attendance_app
```

---

## ✅ Done!

Your Render server is now connected to your local MongoDB!

**Server URL:** `https://YOUR-SERVICE.onrender.com`  
**Database:** Local MongoDB on your PC

---

**Setup Date:** March 3, 2026  
**Time Required:** 10-15 minutes
