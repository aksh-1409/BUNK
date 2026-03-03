/**
 * Offline Timer Manager
 * Handles timer tracking when internet is disconnected but WiFi is connected
 * Syncs offline duration with server when internet reconnects
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import WiFiManager from './WiFiManager';
import { getServerTime } from './ServerTime';

const OFFLINE_EVENTS_KEY = '@offline_events';
const CURRENT_OFFLINE_KEY = '@current_offline_event';

/**
 * Offline Timer Hook
 * Manages local timer when internet is disconnected
 */
export const useOfflineTimer = (studentId, lectureInfo, serverUrl) => {
  const [offlineState, setOfflineState] = useState({
    isOffline: false,
    offlineTimer: 0,
    disconnectedAt: null,
    lastServerTimer: 0,
    wifiConnected: false,
    wifiChecks: 0,
    currentEventId: null
  });

  const [offlineEvents, setOfflineEvents] = useState([]);
  const offlineIntervalRef = useRef(null);
  const wifiCheckIntervalRef = useRef(null);
  const isReconnectingRef = useRef(false);

  /**
   * Load offline events from storage
   */
  const loadOfflineEvents = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(OFFLINE_EVENTS_KEY);
      if (stored) {
        const events = JSON.parse(stored);
        setOfflineEvents(events);
        console.log(`📱 Loaded ${events.length} offline events from storage`);
      }
    } catch (error) {
      console.error('❌ Error loading offline events:', error);
    }
  }, []);

  /**
   * Save offline events to storage
   */
  const saveOfflineEvents = useCallback(async (events) => {
    try {
      await AsyncStorage.setItem(OFFLINE_EVENTS_KEY, JSON.stringify(events));
      console.log(`💾 Saved ${events.length} offline events to storage`);
    } catch (error) {
      console.error('❌ Error saving offline events:', error);
    }
  }, []);

  /**
   * Load current offline event
   */
  const loadCurrentOfflineEvent = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(CURRENT_OFFLINE_KEY);
      if (stored) {
        const event = JSON.parse(stored);
        setOfflineState(prev => ({
          ...prev,
          ...event,
          isOffline: true
        }));
        console.log('📱 Restored offline event:', event.currentEventId);
        return event;
      }
    } catch (error) {
      console.error('❌ Error loading current offline event:', error);
    }
    return null;
  }, []);

  /**
   * Save current offline event
   */
  const saveCurrentOfflineEvent = useCallback(async (event) => {
    try {
      await AsyncStorage.setItem(CURRENT_OFFLINE_KEY, JSON.stringify(event));
    } catch (error) {
      console.error('❌ Error saving current offline event:', error);
    }
  }, []);

  /**
   * Clear current offline event
   */
  const clearCurrentOfflineEvent = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(CURRENT_OFFLINE_KEY);
    } catch (error) {
      console.error('❌ Error clearing current offline event:', error);
    }
  }, []);

  /**
   * Start offline timer
   */
  const startOfflineTimer = useCallback(async (lastServerTimer) => {
    if (offlineState.isOffline) {
      console.log('⚠️ Offline timer already running');
      return;
    }

    try {
      const serverTime = getServerTime();
      const disconnectedAt = serverTime.nowISO();
      const eventId = `OFFLINE_${Date.now()}`;

      // Check WiFi status
      const wifiBSSID = await WiFiManager.getCurrentBSSID();
      const wifiConnected = wifiBSSID !== null;

      const newOfflineState = {
        isOffline: true,
        offlineTimer: 0,
        disconnectedAt: disconnectedAt,
        lastServerTimer: lastServerTimer,
        wifiConnected: wifiConnected,
        wifiChecks: wifiConnected ? 1 : 0,
        currentEventId: eventId,
        lectureId: lectureInfo?.lectureId || null,
        wifiBSSID: wifiBSSID
      };

      setOfflineState(newOfflineState);
      await saveCurrentOfflineEvent(newOfflineState);

      console.log('📴 Offline timer started:', {
        eventId,
        disconnectedAt,
        lastServerTimer,
        wifiConnected
      });

      // Start offline timer interval (increments every second)
      offlineIntervalRef.current = setInterval(() => {
        setOfflineState(prev => {
          const updated = {
            ...prev,
            offlineTimer: prev.offlineTimer + 1
          };
          // Save every 10 seconds to prevent data loss
          if (updated.offlineTimer % 10 === 0) {
            saveCurrentOfflineEvent(updated);
          }
          return updated;
        });
      }, 1000);

      // Start WiFi check interval (every 30 seconds)
      wifiCheckIntervalRef.current = setInterval(async () => {
        const bssid = await WiFiManager.getCurrentBSSID();
        const connected = bssid !== null;
        
        setOfflineState(prev => {
          const updated = {
            ...prev,
            wifiConnected: connected,
            wifiChecks: connected ? prev.wifiChecks + 1 : prev.wifiChecks,
            wifiBSSID: bssid || prev.wifiBSSID
          };
          
          console.log(`📶 WiFi check (offline): ${connected ? '✅' : '❌'} BSSID: ${bssid || 'None'}`);
          
          return updated;
        });
      }, 30000); // Every 30 seconds

    } catch (error) {
      console.error('❌ Error starting offline timer:', error);
    }
  }, [offlineState.isOffline, lectureInfo, saveCurrentOfflineEvent]);

  /**
   * Stop offline timer and prepare for sync
   */
  const stopOfflineTimer = useCallback(() => {
    if (offlineIntervalRef.current) {
      clearInterval(offlineIntervalRef.current);
      offlineIntervalRef.current = null;
    }

    if (wifiCheckIntervalRef.current) {
      clearInterval(wifiCheckIntervalRef.current);
      wifiCheckIntervalRef.current = null;
    }

    console.log('⏹️ Offline timer stopped');
  }, []);

  /**
   * Sync offline time with server
   */
  const syncOfflineTime = useCallback(async (currentLectureInfo) => {
    if (!offlineState.isOffline || isReconnectingRef.current) {
      return { success: false, reason: 'not_offline_or_syncing' };
    }

    isReconnectingRef.current = true;

    try {
      const serverTime = getServerTime();
      const reconnectedAt = serverTime.nowISO();

      console.log('🔄 Syncing offline time with server:', {
        eventId: offlineState.currentEventId,
        offlineDuration: offlineState.offlineTimer,
        disconnectedAt: offlineState.disconnectedAt,
        reconnectedAt: reconnectedAt
      });

      const response = await fetch(`${serverUrl}/api/attendance/sync-offline-time`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentId,
          offlineEvent: {
            eventId: offlineState.currentEventId,
            disconnectedAt: offlineState.disconnectedAt,
            reconnectedAt: reconnectedAt,
            offlineDuration: offlineState.offlineTimer,
            lastServerTimer: offlineState.lastServerTimer,
            proposedNewTimer: offlineState.lastServerTimer + offlineState.offlineTimer,
            wifiBSSID: offlineState.wifiBSSID,
            wifiChecks: offlineState.wifiChecks,
            disconnectedInLecture: lectureInfo,
            reconnectedInLecture: currentLectureInfo
          }
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ Offline time synced successfully:', result);

        // Save to offline events history
        const newEvent = {
          ...offlineState,
          reconnectedAt: reconnectedAt,
          syncedAt: serverTime.nowISO(),
          accepted: result.accepted,
          acceptedDuration: result.acceptedDuration,
          rejectionReason: result.rejectionReason,
          randomRingsVerified: result.randomRingsVerified,
          lectureTransition: result.lectureTransition
        };

        const updatedEvents = [...offlineEvents, newEvent];
        setOfflineEvents(updatedEvents);
        await saveOfflineEvents(updatedEvents);

        // Clear current offline event
        await clearCurrentOfflineEvent();

        // Reset offline state
        setOfflineState({
          isOffline: false,
          offlineTimer: 0,
          disconnectedAt: null,
          lastServerTimer: 0,
          wifiConnected: false,
          wifiChecks: 0,
          currentEventId: null
        });

        stopOfflineTimer();

        // Handle retroactive random rings
        if (result.missedRandomRings && result.missedRandomRings.length > 0) {
          console.log('🔔 Missed random rings detected:', result.missedRandomRings.length);
          return {
            success: true,
            missedRandomRings: result.missedRandomRings,
            newServerTimer: result.newServerTimer,
            requiresVerification: true
          };
        }

        return {
          success: true,
          newServerTimer: result.newServerTimer,
          acceptedDuration: result.acceptedDuration,
          requiresVerification: false
        };

      } else {
        console.error('❌ Offline sync failed:', result.error);
        return {
          success: false,
          error: result.error,
          reason: result.reason
        };
      }

    } catch (error) {
      console.error('❌ Error syncing offline time:', error);
      return {
        success: false,
        error: error.message
      };
    } finally {
      isReconnectingRef.current = false;
    }
  }, [
    offlineState,
    offlineEvents,
    studentId,
    lectureInfo,
    serverUrl,
    saveOfflineEvents,
    clearCurrentOfflineEvent,
    stopOfflineTimer
  ]);

  /**
   * Monitor internet connectivity
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const isConnected = state.isConnected && state.isInternetReachable;
      
      console.log('🌐 Internet status changed:', {
        connected: isConnected,
        type: state.type,
        isInternetReachable: state.isInternetReachable
      });

      // Internet disconnected - start offline timer if not already running
      if (!isConnected && !offlineState.isOffline) {
        console.log('📴 Internet disconnected, checking WiFi...');
        // Will be started by parent component with lastServerTimer
      }

      // Internet reconnected - sync offline time
      if (isConnected && offlineState.isOffline && !isReconnectingRef.current) {
        console.log('🌐 Internet reconnected, syncing offline time...');
        // Will be triggered by parent component
      }
    });

    return () => unsubscribe();
  }, [offlineState.isOffline]);

  /**
   * Load offline events on mount
   */
  useEffect(() => {
    loadOfflineEvents();
    loadCurrentOfflineEvent();
  }, [loadOfflineEvents, loadCurrentOfflineEvent]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      stopOfflineTimer();
    };
  }, [stopOfflineTimer]);

  return {
    // State
    offlineState,
    offlineEvents,
    
    // Actions
    startOfflineTimer,
    stopOfflineTimer,
    syncOfflineTime,
    
    // Computed
    isOffline: offlineState.isOffline,
    offlineTimer: offlineState.offlineTimer,
    wifiConnected: offlineState.wifiConnected,
    
    // Helpers
    formatOfflineTime: (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  };
};

export default useOfflineTimer;
