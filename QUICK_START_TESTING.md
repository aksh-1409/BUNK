# 🚀 Quick Start - Testing Offline Timer Feature

**Date:** March 3, 2026  
**Status:** Ready for Testing

---

## ⚡ Quick Commands

### Start Server:
```bash
node server.js
```

### Start Admin Panel:
```bash
cd admin-panel
npm start
```

### Build Android APK (Debug):
```bash
cd android
./gradlew assembleDebug
```

### Build Android APK (Release):
```bash
cd android
./gradlew assembleRelease
```

---

## 🧪 Testing Scenarios

### Scenario 1: Basic Offline/Online
1. Start lecture on mobile app
2. Turn off mobile data (keep WiFi on)
3. Wait 2 minutes
4. Turn mobile data back on
5. Check if time synced correctly
6. View in admin panel

### Scenario 2: Offline with Random Ring
1. Start lecture on mobile app
2. Turn off mobile data
3. Teacher triggers random ring from admin
4. Turn mobile data back on
5. Verify retroactive ring dialog appears
6. Click "I'm Present"
7. Check if time accepted

### Scenario 3: Multiple Disconnections
1. Start lecture
2. Disconnect internet (1 min)
3. Reconnect (2 min)
4. Disconnect again (1 min)
5. Reconnect
6. Check admin panel shows 2 separate events

### Scenario 4: Lecture Transition
1. Start Lecture 1 (Math, Prof A, Room 101)
2. Disconnect internet
3. Lecture 1 ends, Lecture 2 starts (Physics, Prof B, Room 102)
4. Reconnect internet
5. Check if time split between lectures

### Scenario 5: WiFi Disconnect
1. Start lecture
2. Turn off mobile data
3. Turn off WiFi
4. Wait 1 minute
5. Turn WiFi back on
6. Turn mobile data back on
7. Check if time rejected (WiFi was off)

---

## 📱 Mobile App Testing

### Check These Features:
- [ ] Offline indicator appears when internet lost
- [ ] Offline timer counts up
- [ ] WiFi status shows "Connected"
- [ ] WiFi checks increment
- [ ] Retroactive ring dialog appears
- [ ] Dialog has 30-second countdown
- [ ] "I'm Present" button works
- [ ] "Skip" button works
- [ ] Timer syncs on reconnect

### Expected UI:
```
┌─────────────────────┐
│ 📴 Offline Mode     │
│ WiFi: ✅ Connected  │
│ Duration: 15:30     │
│ Checks: 30          │
└─────────────────────┘
```

---

## 🖥️ Admin Panel Testing

### Check These Features:
- [ ] Attendance table loads
- [ ] "Offline Events" column visible
- [ ] Button shows event count (📴 3)
- [ ] Click button opens modal
- [ ] Modal shows all events
- [ ] Event details are correct
- [ ] Summary statistics correct
- [ ] Close button works

### Expected UI:
```
Table Row:
┌──────┬─────────────┬─────────┐
│ Name │ Offline Evt │ Actions │
├──────┼─────────────┼─────────┤
│ John │   📴 3      │  👁️ 📥  │
└──────┴─────────────┴─────────┘
```

---

## 🔍 What to Look For

### Success Indicators:
- ✅ No errors in console
- ✅ Timer continues during offline
- ✅ Sync happens automatically
- ✅ Admin panel shows events
- ✅ All data is accurate

### Failure Indicators:
- ❌ Timer stops during offline
- ❌ Sync fails on reconnect
- ❌ Admin panel shows no events
- ❌ Data is incorrect
- ❌ Errors in console

---

## 📊 Server Endpoints to Test

### 1. Sync Offline Time:
```bash
POST http://localhost:3000/api/attendance/sync-offline-time
Content-Type: application/json

{
  "enrollmentNo": "2024001",
  "offlineDuration": 900,
  "disconnectedAt": "2026-03-03T13:15:00Z",
  "reconnectedAt": "2026-03-03T13:30:00Z",
  "wifiBSSID": "b4:86:18:6f:fb:ec",
  "wifiChecks": 30,
  "lastServerTimer": 1800,
  "currentLecture": {
    "subject": "Data Structures",
    "teacherId": "T001",
    "room": "Lab 101"
  }
}
```

### 2. Get Offline Events:
```bash
GET http://localhost:3000/api/attendance/offline-events/:sessionId
```

### 3. Verify Missed Rings:
```bash
POST http://localhost:3000/api/attendance/verify-missed-rings
Content-Type: application/json

{
  "enrollmentNo": "2024001",
  "sessionId": "session123",
  "verifiedRings": ["ring1", "ring2"]
}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Offline timer not starting
**Solution:** Check NetInfo is installed and working
```bash
npm install @react-native-community/netinfo
```

### Issue 2: Admin panel not showing events
**Solution:** Check session has offlineEvents array
```javascript
// In MongoDB, check:
db.attendancesessions.findOne({ enrollmentNo: "2024001" })
// Should have offlineEvents: []
```

### Issue 3: Sync fails
**Solution:** Check server endpoint is running
```bash
curl http://localhost:3000/api/health
```

### Issue 4: WiFi verification fails
**Solution:** Check BSSID is correct
```javascript
// In mobile app, log BSSID:
console.log('WiFi BSSID:', wifiBSSID);
```

---

## 📝 Test Results Template

### Test Date: ___________
### Tester: ___________

| Scenario | Status | Notes |
|----------|--------|-------|
| Basic Offline/Online | ⬜ Pass / ⬜ Fail | |
| Offline with Random Ring | ⬜ Pass / ⬜ Fail | |
| Multiple Disconnections | ⬜ Pass / ⬜ Fail | |
| Lecture Transition | ⬜ Pass / ⬜ Fail | |
| WiFi Disconnect | ⬜ Pass / ⬜ Fail | |
| Admin Panel Display | ⬜ Pass / ⬜ Fail | |

### Overall Result: ⬜ Pass / ⬜ Fail

### Issues Found:
1. 
2. 
3. 

### Recommendations:
1. 
2. 
3. 

---

## 🎯 Success Criteria

### Must Pass:
- ✅ Offline timer runs when internet lost
- ✅ WiFi verification continues
- ✅ Sync happens on reconnect
- ✅ Admin panel shows events
- ✅ No data loss
- ✅ No crashes

### Nice to Have:
- ✅ Smooth UI transitions
- ✅ Clear error messages
- ✅ Fast sync speed
- ✅ Beautiful admin panel

---

## 📞 Need Help?

### Documentation:
- `OFFLINE_TIMER_IMPLEMENTATION.md` - Technical details
- `OFFLINE_TIMER_QUICK_REFERENCE.md` - Quick reference
- `FINAL_INTEGRATION_SUMMARY.md` - Complete overview

### Check Logs:
```bash
# Mobile app logs (Android)
adb logcat | grep "OfflineTimer"

# Server logs
# Check console output

# Admin panel logs
# Check browser console (F12)
```

---

## 🎉 Ready to Test!

All components are integrated and ready. Follow the scenarios above and report any issues.

**Good luck with testing! 🚀**

---

**Testing Date:** March 3, 2026  
**Version:** 1.0.0  
**Status:** Ready for Testing
