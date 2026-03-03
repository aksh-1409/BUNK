# 📴 Offline Timer - Quick Reference Guide

## 🎯 What It Does

Allows students to track attendance even when internet is lost, as long as they stay connected to classroom WiFi.

---

## 🔄 How It Works

```
Internet Connected → Timer on Server ✅
       ↓
Internet Lost → Timer on Device 📱
       ↓
WiFi Verified Every 30s ✅
       ↓
Internet Restored → Sync with Server 🔄
       ↓
Validate & Update ✅
```

---

## 📊 Key Scenarios

### ✅ Normal Offline/Online
- Internet disconnects → Local timer starts
- WiFi stays connected → Timer continues
- Internet reconnects → Full time accepted

### 🔔 Offline with Random Ring
- Random ring during offline → Stored by server
- On reconnect → Student must verify presence
- Verified ✅ → Full time accepted
- Not verified ❌ → Time limited to before ring

### 🔄 Multiple Disconnections
- Each disconnect tracked separately
- All offline periods accumulated
- Total = sum of all offline times

### 📚 Lecture Transition
- Same lecture → Full time accepted
- Different lecture → Time split between lectures
- Validates: subject, professor, room, WiFi BSSID

### ❌ Offline Entire Lecture
- Offline >= 95% of lecture → Mark ABSENT
- Student can request manual override from teacher

---

## 🔐 Security Rules

1. **WiFi BSSID** - Must stay connected to classroom WiFi
2. **Max Duration** - 2 hours max per offline event
3. **Random Rings** - Must verify if occurred during offline
4. **Lecture Match** - Must be in correct lecture/room
5. **Server Validation** - All offline time validated by server

---

## 📱 Student Experience

### When Internet Disconnects:
```
📴 "Internet connection lost"
📶 "Staying connected to classroom WiFi..."
⏱️ Timer continues running normally
✅ Attendance tracking continues
```

### When Internet Reconnects:
```
🌐 "Internet restored, syncing..."
🔄 "Validating offline attendance..."
✅ "Offline time accepted: 15 minutes"
```

### If Random Ring Missed:
```
🔔 "You missed a random ring at 1:20 PM"
⏰ "Respond within 30 seconds to verify presence"
✅ "I'm Present" → Full time accepted
⏭️ "Skip" → Time limited
```

---

## 🎓 Teacher View

### Offline Event Notification:
```
📴 "John Doe went offline at 1:10 PM"
📶 "WiFi: Connected to Lab 101"
⏱️ "Offline duration: 15 minutes"
✅ "Offline time accepted"
```

### Random Ring During Offline:
```
🔔 "Random ring triggered at 1:20 PM"
📴 "3 students offline, will verify on reconnect"
✅ "2 students verified"
❌ "1 student did not verify (time limited)"
```

---

## 📊 Attendance Calculation

### Example Lecture (60 minutes):
```
Online time: 45 minutes
Offline time (accepted): 10 minutes
Total attended: 55 minutes
Attendance: 55/60 = 91.7% ✅ PRESENT
```

### With Unverified Ring:
```
Online time: 45 minutes
Offline time (claimed): 10 minutes
Random ring at: 5 minutes into offline
Not verified: Time limited to 5 minutes
Total attended: 50 minutes
Attendance: 50/60 = 83.3% ✅ PRESENT
```

---

## 🔧 Technical Details

### Files:
- `OfflineTimerManager.js` - Core logic
- `RetroactiveRandomRingDialog.js` - Verification UI
- `server.js` - Sync endpoints

### Endpoints:
- `POST /api/attendance/sync-offline-time` - Sync offline duration
- `POST /api/attendance/verify-missed-rings` - Verify retroactive rings

### Storage:
- `@offline_events` - History of offline events
- `@current_offline_event` - Active offline session

---

## ✅ Benefits

1. **Fair Attendance** - No penalty for internet issues
2. **Security** - WiFi verification prevents fraud
3. **Flexibility** - Works with temporary disconnections
4. **Transparency** - All offline events logged
5. **Teacher Control** - Manual override available

---

## ⚠️ Limitations

1. **WiFi Required** - Must stay connected to classroom WiFi
2. **Max Duration** - 2 hours max per offline event
3. **Entire Lecture** - Offline entire lecture = absent
4. **Random Rings** - Must verify if missed
5. **Manual Override** - Teacher can override if needed

---

## 🚀 Status

✅ **Fully Implemented**  
✅ **Server Endpoints Ready**  
✅ **UI Components Created**  
⏳ **Integration Pending**  
⏳ **Testing Required**

---

**Quick Start:** See `OFFLINE_TIMER_IMPLEMENTATION.md` for complete details.
