# 🚀 Render Deployment with Local MongoDB

**Date:** March 3, 2026  
**Setup:** Render Server + Local MongoDB Database

---

## ⚠️ Important Notice

You want to:
- ✅ Host server on Render (cloud)
- ✅ Use your local MongoDB (on your PC with existing data)

This requires **exposing your local MongoDB to the internet** so Render can connect to it.

---

## 🎯 Two Options

### Option 1: MongoDB Tunneling (Recommended for Testing)
Use a service like **ngrok** or **localtunnel** to expose your local MongoDB

### Option 2: Port Forwarding (For Production)
Configure your router to forward MongoDB port to your PC

---

## 🔧 Option 1: Using ngrok (Easiest)

### Step 1: Install ngrok

**Windows:**
1. Download from https://ngrok.com/download
2. Extract to a folder (e.g., `C:\ngrok`)
3. Sign up for free account at https://ngrok.com
4. Get your auth token from dashboard

**Setup ngrok:**
```bash
# Navigate to ngrok folder
cd C:\ngrok

# Add auth token (get from ngrok dashboard)
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### Step 2: Expose MongoDB Port

**Start ngrok tunnel:**
```bash
# Expose MongoDB port 27017
ngrok tcp 27017
```

**You'll see output like:**
```
Forwarding    tcp://0.tcp.ngrok.io:12345 -> localhost:27017
```

**Copy the forwarding address:** `0.tcp.ngrok.io:12345`

### Step 3: Get MongoDB Connection String

Your connection string will be:
```
mongodb://0.tcp.ngrok.io:12345/attendance_app
```

**If MongoDB has authentication:**
```
mongodb://username:password@0.tcp.ngrok.io:12345/attendance_app
```

### Step 4: Configure MongoDB for Remote Access

**Edit MongoDB config file:**

**Location:** `C:\Program Files\MongoDB\Server\7.0\bin\mongod.cfg`

**Change:**
```yaml
# Before:
net:
  bindIp: 127.0.0.1

# After:
net:
  bindIp: 0.0.0.0
```

**Restart MongoDB:**
```bash
# Open Command Prompt as Administrator
net stop MongoDB
net start MongoDB
```

### Step 5: Test Connection Locally

```bash
# Test from your PC
mongosh "mongodb://0.tcp.ngrok.io:12345/attendance_app"
```

### Step 6: Deploy to Render

1. Go to https://dashboard.render.com
2. Create new Web Service
3. Connect GitHub repository
4. Add environment variable:
   ```
   MONGODB_URI=mongodb://0.tcp.ngrok.io:12345/attendance_app
   ```
5. Deploy!

### Step 7: Keep ngrok Running

**Important:** ngrok must be running 24/7 for Render to access your database.

**To run ngrok in background:**
```bash
# Windows - Create a batch file: start-ngrok.bat
@echo off
cd C:\ngrok
ngrok tcp 27017
```

**Run on startup:**
1. Press `Win + R`
2. Type `shell:startup`
3. Create shortcut to `start-ngrok.bat`

---

## 🔧 Option 2: Port Forwarding (Advanced)

### Step 1: Configure MongoDB

**Edit MongoDB config:**
```yaml
net:
  bindIp: 0.0.0.0
  port: 27017
```

**Restart MongoDB:**
```bash
net stop MongoDB
net start MongoDB
```

### Step 2: Configure Router

1. Open router admin panel (usually http://192.168.1.1)
2. Find **Port Forwarding** section
3. Add new rule:
   - **Service Name:** MongoDB
   - **External Port:** 27017
   - **Internal IP:** Your PC's local IP (e.g., 192.168.1.6)
   - **Internal Port:** 27017
   - **Protocol:** TCP
4. Save settings

### Step 3: Get Your Public IP

**Find your public IP:**
```bash
# Visit in browser:
https://whatismyipaddress.com/

# Or use command:
curl ifconfig.me
```

**Example:** `203.0.113.45`

### Step 4: Test External Access

**From another network (mobile data):**
```bash
mongosh "mongodb://203.0.113.45:27017/attendance_app"
```

### Step 5: Deploy to Render

Add environment variable:
```
MONGODB_URI=mongodb://203.0.113.45:27017/attendance_app
```

### Step 6: Handle Dynamic IP (Important!)

**Problem:** Your public IP may change.

**Solutions:**

**A. Use Dynamic DNS (DDNS):**
1. Sign up for free DDNS service (e.g., No-IP, DuckDNS)
2. Get a hostname (e.g., `myserver.ddns.net`)
3. Install DDNS client on your PC
4. Use hostname in connection string:
   ```
   mongodb://myserver.ddns.net:27017/attendance_app
   ```

**B. Use Static IP:**
- Contact your ISP to get a static IP address (usually costs extra)

---

## 🔒 Security Considerations

### 1. Enable MongoDB Authentication

**Create admin user:**
```bash
mongosh

use admin
db.createUser({
  user: "admin",
  pwd: "STRONG_PASSWORD_HERE",
  roles: ["root"]
})
```

**Enable authentication in mongod.cfg:**
```yaml
security:
  authorization: enabled
```

**Restart MongoDB:**
```bash
net stop MongoDB
net start MongoDB
```

**Update connection string:**
```
mongodb://admin:STRONG_PASSWORD_HERE@0.tcp.ngrok.io:12345/attendance_app
```

### 2. Use Firewall Rules

**Windows Firewall:**
1. Open Windows Defender Firewall
2. Advanced Settings
3. Inbound Rules → New Rule
4. Port → TCP → 27017
5. Allow connection
6. Apply to all profiles

### 3. Use IP Whitelist (if possible)

**In MongoDB:**
```javascript
// Only allow specific IPs
db.adminCommand({
  setParameter: 1,
  allowedIPAddresses: ["RENDER_IP_ADDRESS"]
})
```

---

## 📊 Comparison: ngrok vs Port Forwarding

| Feature | ngrok | Port Forwarding |
|---------|-------|-----------------|
| **Setup** | Easy | Medium |
| **Cost** | Free tier available | Free |
| **Reliability** | Good | Excellent |
| **Speed** | Slightly slower | Fast |
| **Security** | Built-in encryption | Manual setup |
| **Dynamic IP** | Not affected | Requires DDNS |
| **Maintenance** | Must keep running | Set and forget |
| **Best For** | Testing/Development | Production |

---

## 🚀 Complete Deployment Steps

### Using ngrok (Recommended):

1. **Install and configure ngrok**
   ```bash
   ngrok config add-authtoken YOUR_TOKEN
   ```

2. **Start ngrok tunnel**
   ```bash
   ngrok tcp 27017
   ```

3. **Configure MongoDB for remote access**
   - Edit `mongod.cfg`
   - Set `bindIp: 0.0.0.0`
   - Restart MongoDB

4. **Enable MongoDB authentication** (recommended)
   ```bash
   mongosh
   use admin
   db.createUser({user: "admin", pwd: "password", roles: ["root"]})
   ```

5. **Get ngrok URL**
   - Copy from ngrok terminal: `0.tcp.ngrok.io:12345`

6. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Deploy to Render"
   git push origin main
   ```

7. **Deploy on Render**
   - Create Web Service
   - Connect GitHub
   - Add environment variable:
     ```
     MONGODB_URI=mongodb://admin:password@0.tcp.ngrok.io:12345/attendance_app
     ```
   - Deploy

8. **Test deployment**
   ```bash
   curl https://YOUR-SERVICE.onrender.com/api/health
   ```

9. **Keep ngrok running**
   - Set up to run on startup
   - Monitor connection

---

## 🐛 Troubleshooting

### Issue 1: Render Can't Connect to MongoDB

**Check:**
- ngrok is running
- MongoDB is running
- MongoDB bindIp is `0.0.0.0`
- Firewall allows port 27017

**Test:**
```bash
# From another network
mongosh "mongodb://0.tcp.ngrok.io:12345/attendance_app"
```

### Issue 2: ngrok Tunnel Disconnects

**Solution:**
- Free ngrok tunnels disconnect after 8 hours
- Upgrade to paid plan ($8/month) for persistent tunnels
- Or restart ngrok automatically

**Auto-restart script (Windows):**
```batch
@echo off
:start
ngrok tcp 27017
timeout /t 5
goto start
```

### Issue 3: Connection Timeout

**Check:**
- Your PC is on and not sleeping
- MongoDB service is running
- Internet connection is stable
- ngrok tunnel is active

### Issue 4: Authentication Failed

**Solution:**
- Verify username and password
- Check connection string format
- Ensure user has correct permissions

---

## 💰 Cost Breakdown

### Using ngrok:
- **ngrok Free:** $0/month (8-hour sessions)
- **ngrok Pro:** $8/month (persistent tunnels)
- **Render Free:** $0/month (sleeps after 15 min)
- **Render Starter:** $7/month (always-on)

**Total:**
- Testing: $0/month (ngrok free + Render free)
- Production: $15/month (ngrok pro + Render starter)

### Using Port Forwarding:
- **Port Forwarding:** $0/month
- **DDNS Service:** $0-5/month
- **Render Starter:** $7/month

**Total:**
- Production: $7-12/month

---

## ⚠️ Important Warnings

### 1. PC Must Be Always On
- Your PC must be running 24/7
- MongoDB must be running
- ngrok must be running (if using)
- Internet must be stable

### 2. Security Risks
- Exposing MongoDB to internet has security risks
- Always use authentication
- Use strong passwords
- Consider VPN or SSH tunnel for production

### 3. Performance
- Latency will be higher than cloud database
- Depends on your internet speed
- Upload speed is critical

### 4. Reliability
- If your PC shuts down, database is unavailable
- If internet disconnects, database is unavailable
- Power outages affect availability

---

## 🎯 Recommended Setup

### For Testing/Development:
```
✅ Use ngrok (free tier)
✅ Use Render free tier
✅ Keep PC on during testing
Total Cost: $0/month
```

### For Production:
```
⚠️ Consider migrating to MongoDB Atlas
   - More reliable
   - Better performance
   - Automatic backups
   - No need to keep PC on
   - Free tier available
```

**Or if you must use local:**
```
✅ Use ngrok Pro ($8/month)
✅ Use Render Starter ($7/month)
✅ Enable MongoDB authentication
✅ Set up automatic backups
✅ Use UPS for power backup
Total Cost: $15/month
```

---

## 📋 Quick Checklist

Before deploying:
- [ ] ngrok installed and configured
- [ ] ngrok tunnel running
- [ ] MongoDB configured for remote access (bindIp: 0.0.0.0)
- [ ] MongoDB authentication enabled
- [ ] Firewall allows port 27017
- [ ] Connection tested from external network
- [ ] PC set to never sleep
- [ ] MongoDB set to start on boot
- [ ] ngrok set to start on boot

After deploying:
- [ ] Render service deployed
- [ ] Health endpoint returns "ok"
- [ ] Database connection works
- [ ] Existing data accessible
- [ ] Mobile app updated with Render URL
- [ ] Admin panel updated with Render URL

---

## 🎉 Summary

**Setup:**
1. Use ngrok to expose local MongoDB
2. Deploy server to Render
3. Connect Render to local MongoDB via ngrok
4. Keep PC and ngrok running 24/7

**Pros:**
- ✅ Keep existing data
- ✅ No data migration needed
- ✅ Free tier available

**Cons:**
- ⚠️ PC must be always on
- ⚠️ Less reliable than cloud
- ⚠️ Security considerations
- ⚠️ Performance depends on internet

---

**Deployment Date:** March 3, 2026  
**Setup:** Render + Local MongoDB  
**Status:** Ready to Deploy  
**Recommended:** ngrok for easy setup
