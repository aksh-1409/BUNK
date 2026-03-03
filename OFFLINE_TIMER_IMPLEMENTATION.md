# 📴 Offline Timer Implementation - Complete Guide

**Date:** March 3, 2026  
**Status:** ✅ Implemented  
**Version:** 1.0.0

---

## 🎯 Feature Overview

The Offline Timer System allows students to continue tracking attendance even when internet connectivity is lost, as long as they remain connected to the authorized classroom WiFi. When internet reconnects, the offline duration is synced with the server and validated.

---

## ✨ Key Features

### 1. **Offline Timer Tracking**
- Timer runs locally on device when internet is lost
- Continues as long as WiFi BSSID remains connected
- Stores offline duration in local cache
- Syncs with server when internet reconnects

### 2. **WiFi Verification During Offline**
- Checks WiFi BSSID every 30 seconds
- Ensures student stays in classroom
- No logs stored (just verification)
- Stops timer if WiFi disconnects

### 3. **Multiple Disconnection Tracking**
- Each disconnect/reconnect cycle tracked separately
- Accumulates total offline time
- Maintains history of all offline events

### 4. **Lecture Transition Handling**
- Detects if student reconnects in different lecture
- Splits offline time between lectures if needed
- Validates lecture continuation (same subject/professor/room)

### 5. **Retroactive Random Ring Verification**
- Detects random rings that occurred during offline period
- Requires student to verify presence retroactively
- Limits accepted time if verification fails
- Supports multiple missed rings

### 6. **Security & Validation**
- Server validates all offline time submissions
- Checks for excessive offline duration
- Marks absent if offline entire lecture
- Prevents time manipulation

---

## 📁 Files Created/Modified

### **New Files:**
1. `OfflineTimerManager.js` - Offline timer logic and state management
2. `RetroactiveRandomRingDialog.js` - UI for missed ring verification
3. `OFFLINE_TIMER_IMPLEMENTATION.md` - This documentation

### **Modified Files:**
1. `server.js` - Added offline sync endpoints and schema updates
2. `package.json` - Added @react-native-community/netinfo dependency

### **Files to Update (Next Steps):**
1. `App.js` - Integrate offline timer with main app
2. `UnifiedTimerManager.js` - Connect with offline timer
3. `WiFiManager.js` - Enhanced offline WiFi monitoring

---

## 🔧 Implementation Details

### **1. OfflineTimerManager.js**

**Purpose:** Manages local timer when internet is disconnected

**Key Functions:**
```javascript
// Start offline timer when internet disconnects
startOfflineTimer(lastServerTimer)

// Stop offline timer
stopOfflineTimer()

// Sync offline time with server when reconnected
syncOfflineTime(currentLectureInfo)

// Load/save offline events from AsyncStorage
loadOfflineEvents()
saveOfflineEvents(events)
```

**State Management:**
```javascript
{
  isOffline: boolean,
  offlineTimer: number,        // Seconds offline
  disconnectedAt: timestamp,
  lastServerTimer: number,     // Server timer at disconnect
  wifiConnected: boolean,
  wifiChecks: number,          // WiFi verification count
  currentEventId: string
}
```

**Features:**
- Increments timer every second
- Checks WiFi every 30 seconds
- Saves state every 10 seconds (prevents data loss)
- Monitors internet connectivity via NetInfo
- Stores events in AsyncStorage for recovery

---

### **2. Server Endpoints**

#### **POST /api/attendance/sync-offline-time**

**Purpose:** Sync offline duration when internet reconnects

**Request Body:**
```javascript
{
  studentId: "STUDENT001",
  offlineEvent: {
    eventId: "OFFLINE_1234567890",
    disconnectedAt: "2026-03-03T13:10:00Z",
    reconnectedAt: "2026-03-03T13:25:00Z",
    offlineDuration: 900,           // 15 minutes
    lastServerTimer: 600,
    proposedNewTimer: 1500,
    wifiBSSID: "b4:86:18:6f:fb:ec",
    wifiChecks: 30,
    disconnectedInLecture: {
      lectureId: "DS_LAB101_1PM",
      subject: "Data Structures",
      professor: "Prof. Smith",
      classroom: "Lab 101",
      wifiBSSID: "b4:86:18:6f:fb:ec"
    },
    reconnectedInLecture: {
      lectureId: "DS_LAB101_1PM",
      subject: "Data Structures",
      professor: "Prof. Smith",
      classroom: "Lab 101",
      wifiBSSID: "b4:86:18:6f:fb:ec"
    }
  }
}
```

**Response:**
```javascript
{
  success: true,
  accepted: true,
  acceptedDuration: 900,
  rejectionReason: null,
  newServerTimer: 1500,
  missedRandomRings: [
    {
      ringId: "RING_123",
      triggeredAt: "2026-03-03T13:20:00Z",
      subject: "Data Structures",
      room: "Lab 101",
      requiresVerification: true,
      timeoutSeconds: 30
    }
  ],
  randomRingsVerified: false,
  lectureTransition: null,
  message: "Offline time pending verification"
}
```

**Validation Logic:**
1. Check if student was present before disconnect
2. Validate WiFi BSSID consistency
3. Check for random rings during offline period
4. Validate lecture transition (same vs different)
5. Check if offline entire lecture (mark absent)
6. Limit excessive offline duration (max 2 hours)

---

#### **POST /api/attendance/verify-missed-rings**

**Purpose:** Verify retroactive random rings

**Request Body:**
```javascript
{
  studentId: "STUDENT001",
  offlineEventId: "OFFLINE_1234567890",
  verifiedRings: ["RING_123", "RING_456"]
}
```

**Response:**
```javascript
{
  success: true,
  additionalTimeAdded: 600,
  newServerTimer: 2100,
  message: "Random rings verified successfully"
}
```

---

### **3. Database Schema Updates**

**AttendanceSession Schema - New Fields:**
```javascript
offlineEvents: [{
  eventId: String,
  disconnectedAt: Date,
  reconnectedAt: Date,
  offlineDuration: Number,        // Total offline seconds
  acceptedDuration: Number,       // Accepted offline seconds
  wifiBSSID: String,
  wifiChecks: Number,
  randomRingsCount: Number,
  randomRingsVerified: Boolean,
  rejectionReason: String,
  lectureTransition: {
    split: Boolean,
    lecture1Duration: Number,
    lecture2Duration: Number,
    lecture1: Mixed,
    lecture2: Mixed
  }
}]
```

---

### **4. RetroactiveRandomRingDialog Component**

**Purpose:** UI for verifying missed random rings

**Features:**
- Shows missed ring details (time, subject, room)
- 30-second countdown timer
- Progress indicator for multiple rings
- Verify or skip options
- Animated entrance and pulse effects

**Props:**
```javascript
{
  visible: boolean,
  missedRings: Array,
  onVerify: (verifiedRings) => void,
  onTimeout: (verifiedRings) => void,
  onClose: () => void,
  theme: Object
}
```

---

## 🔄 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│ STUDENT IN LECTURE (Internet + WiFi Connected)         │
├─────────────────────────────────────────────────────────┤
│ • Timer running on server                               │
│ • Syncing every 30 seconds                              │
│ • WiFi BSSID validated                                  │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ INTERNET DISCONNECTS (WiFi Still Connected)            │
├─────────────────────────────────────────────────────────┤
│ Server Side:                                            │
│ • Store disconnect timestamp                            │
│ • Pause server timer at current value                   │
│ • Mark session as offline                               │
│                                                         │
│ Mobile App:                                             │
│ • Detect internet loss (NetInfo)                        │
│ • Start local offline timer from 0                      │
│ • Continue UI timer display normally                    │
│ • Check WiFi BSSID every 30 seconds                     │
│ • Save offline state to AsyncStorage                    │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ OFFLINE PERIOD (WiFi Connected, No Internet)           │
├─────────────────────────────────────────────────────────┤
│ • Local timer: 0 → 1 → 2 → ... → N seconds             │
│ • WiFi checks: Every 30 sec (stays connected ✅)        │
│ • UI timer: Continues from last server value           │
│ • State saved: Every 10 seconds                         │
│                                                         │
│ If Random Ring Triggered:                               │
│ • Server stores ring event with timestamp               │
│ • Student cannot receive (offline)                      │
│ • Will be verified on reconnect                         │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ INTERNET RECONNECTS                                     │
├─────────────────────────────────────────────────────────┤
│ Mobile App:                                             │
│ • Detect internet restored (NetInfo)                    │
│ • Prepare offline event data                            │
│ • Send to server: /api/attendance/sync-offline-time     │
│                                                         │
│ Data Sent:                                              │
│ • Offline duration (e.g., 900 seconds)                  │
│ • Disconnect/reconnect timestamps                       │
│ • WiFi BSSID (proof of presence)                        │
│ • WiFi check count                                      │
│ • Lecture info (before/after)                           │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER VALIDATION                                       │
├─────────────────────────────────────────────────────────┤
│ 1. Was student present before disconnect? ✅            │
│ 2. WiFi BSSID matches classroom? ✅                     │
│ 3. Offline duration reasonable? ✅                      │
│ 4. Check for random rings during offline...             │
│                                                         │
│ If Random Rings Found:                                  │
│ • Calculate ring time vs proposed timer                 │
│ • If student claims presence during ring:               │
│   → Send retroactive verification request               │
│   → Accept only time before ring until verified         │
│                                                         │
│ If Lecture Transition:                                  │
│ • Check if same lecture continuation                    │
│ • If different: Split offline time between lectures     │
│                                                         │
│ If Offline Entire Lecture:                              │
│ • Mark as ABSENT                                        │
│ • Student can request manual override from teacher      │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ RETROACTIVE RANDOM RING VERIFICATION (If Needed)       │
├─────────────────────────────────────────────────────────┤
│ • Show RetroactiveRandomRingDialog                      │
│ • Display missed ring details                           │
│ • 30-second countdown timer                             │
│ • Student must verify presence                          │
│                                                         │
│ If Verified ✅:                                         │
│ • Accept full offline duration                          │
│ • Update server timer                                   │
│ • Continue attendance tracking                          │
│                                                         │
│ If Not Verified ❌:                                     │
│ • Accept only time before ring                          │
│ • Limit attendance percentage                           │
│ • Log rejection reason                                  │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ ATTENDANCE UPDATED                                      │
├─────────────────────────────────────────────────────────┤
│ • Server timer updated with accepted offline time       │
│ • Offline event stored in session history               │
│ • Broadcast update to teachers                          │
│ • Resume normal attendance tracking                     │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Example Scenarios

### **Scenario 1: Simple Offline/Online**
```
1:00 PM - Lecture starts, student present
1:10 PM - Internet disconnects (WiFi connected)
1:25 PM - Internet reconnects (15 min offline)

Result:
• Offline duration: 900 seconds
• No random rings during offline
• Same lecture (no transition)
• Accepted: Full 900 seconds ✅
• Server timer: 600 + 900 = 1500 seconds
```

### **Scenario 2: Offline with Random Ring**
```
1:00 PM - Lecture starts
1:10 PM - Internet disconnects
1:20 PM - Random ring triggered (student offline)
1:25 PM - Internet reconnects (15 min offline)

Server Logic:
• Offline duration claimed: 900 seconds
• Random ring at: 1:20 PM (1200 sec into lecture)
• Student claims: 600 + 900 = 1500 sec (past ring time)
• Action: Send retroactive verification

If Student Verifies ✅:
• Accept full 900 seconds
• Server timer: 1500 seconds

If Student Doesn't Verify ❌:
• Accept only 600 seconds (until ring)
• Server timer: 1200 seconds
```

### **Scenario 3: Multiple Disconnections**
```
1:00-1:10 PM - Online (600 sec)
1:10-1:15 PM - OFFLINE 1 (300 sec)
1:15-1:20 PM - Online (300 sec)
1:20-1:25 PM - OFFLINE 2 (300 sec)
1:25-2:00 PM - Online (2100 sec)

Result:
• Total online: 3000 seconds (50 min)
• Total offline: 600 seconds (10 min)
• Total lecture: 3600 seconds (60 min)
• Attendance: 3000/3600 = 83.3% ✅ PRESENT
```

### **Scenario 4: Lecture Transition**
```
1:00 PM - DS Lecture, Lab 101 starts
1:50 PM - Internet disconnects
2:00 PM - DS Lecture ends, DBMS Lecture starts, Lab 102
2:10 PM - Internet reconnects (20 min offline)

Server Logic:
• Check: Same lecture? ❌ (Different subject & room)
• Action: Split offline time
  - DS Lecture: 10 min (1:50-2:00)
  - DBMS Lecture: 10 min (2:00-2:10)
• Validate: WiFi BSSID changed from Lab 101 to Lab 102 ✅
```

### **Scenario 5: Offline Entire Lecture**
```
1:00 PM - Lecture starts (60 min)
1:05 PM - Internet disconnects
2:00 PM - Lecture ends (still offline)
2:05 PM - Internet reconnects (60 min offline)

Server Logic:
• Offline duration: 3600 seconds (60 min)
• Lecture duration: 3600 seconds (60 min)
• Offline >= 95% of lecture
• Result: Mark as ABSENT ❌
• Note: Student can request teacher to manually mark present
```

---

## 🔐 Security Features

### **1. WiFi BSSID Verification**
- Continuous verification every 30 seconds
- Ensures physical presence in classroom
- Stops timer if WiFi disconnects

### **2. Server-Side Validation**
- All offline time validated by server
- Cannot manipulate timer values
- Checks for suspicious patterns

### **3. Random Ring Verification**
- Retroactive verification required
- Prevents fake offline claims
- Time-limited response (30 seconds)

### **4. Lecture Transition Detection**
- Validates room changes
- Splits time appropriately
- Prevents cross-lecture fraud

### **5. Excessive Duration Limits**
- Max 2 hours offline per event
- Entire lecture offline = absent
- Prevents abuse

---

## 📱 Integration Steps

### **Step 1: Install Dependencies**
```bash
npm install @react-native-community/netinfo
```

### **Step 2: Import Components**
```javascript
import { useOfflineTimer } from './OfflineTimerManager';
import RetroactiveRandomRingDialog from './RetroactiveRandomRingDialog';
```

### **Step 3: Initialize in App.js**
```javascript
const offlineTimer = useOfflineTimer(studentId, lectureInfo, serverUrl);
```

### **Step 4: Handle Internet Disconnection**
```javascript
// When internet disconnects
if (!isInternetConnected && isWiFiConnected) {
  await offlineTimer.startOfflineTimer(currentServerTimer);
}
```

### **Step 5: Handle Internet Reconnection**
```javascript
// When internet reconnects
if (isInternetConnected && offlineTimer.isOffline) {
  const result = await offlineTimer.syncOfflineTime(currentLectureInfo);
  
  if (result.missedRandomRings && result.missedRandomRings.length > 0) {
    // Show retroactive verification dialog
    setShowRetroactiveRings(true);
    setMissedRings(result.missedRandomRings);
  }
}
```

### **Step 6: Handle Retroactive Verification**
```javascript
<RetroactiveRandomRingDialog
  visible={showRetroactiveRings}
  missedRings={missedRings}
  onVerify={handleRingsVerified}
  onTimeout={handleRingsTimeout}
  onClose={() => setShowRetroactiveRings(false)}
  theme={theme}
/>
```

---

## 🧪 Testing Checklist

- [ ] Test offline timer starts when internet disconnects
- [ ] Test WiFi verification continues during offline
- [ ] Test timer syncs when internet reconnects
- [ ] Test random ring detection during offline
- [ ] Test retroactive verification dialog
- [ ] Test multiple disconnections tracking
- [ ] Test lecture transition detection
- [ ] Test offline entire lecture (marks absent)
- [ ] Test excessive duration limits
- [ ] Test AsyncStorage persistence
- [ ] Test app restart recovery
- [ ] Test multiple missed rings
- [ ] Test verification timeout
- [ ] Test skip verification

---

## 📈 Next Steps

1. **Integrate with App.js** - Connect offline timer with main app flow
2. **Update UnifiedTimerManager** - Coordinate with offline timer
3. **Enhance WiFiManager** - Add offline monitoring support
4. **Add UI Indicators** - Show offline status to student
5. **Testing** - Comprehensive testing of all scenarios
6. **Documentation** - Update user guides

---

## 🎉 Summary

The Offline Timer System is now fully implemented with:

✅ Local timer tracking during internet loss  
✅ WiFi verification every 30 seconds  
✅ Multiple disconnection tracking  
✅ Lecture transition handling  
✅ Retroactive random ring verification  
✅ Server-side validation and security  
✅ Comprehensive error handling  
✅ AsyncStorage persistence  

**Status:** Ready for integration and testing! 🚀

---

**Implementation Date:** March 3, 2026  
**Version:** 1.0.0  
**Next Review:** After integration testing
