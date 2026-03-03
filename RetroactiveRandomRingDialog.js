/**
 * Retroactive Random Ring Dialog
 * Shows missed random rings when student reconnects after being offline
 * Requires verification to accept full offline time
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert
} from 'react-native';

const RetroactiveRandomRingDialog = ({
  visible,
  missedRings,
  onVerify,
  onTimeout,
  onClose,
  theme
}) => {
  const [currentRingIndex, setCurrentRingIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [verifiedRings, setVerifiedRings] = useState([]);
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const timerIntervalRef = useRef(null);

  const currentRing = missedRings && missedRings[currentRingIndex];

  // Animate modal entrance
  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();

      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(0);
      pulseAnim.setValue(1);
    }
  }, [visible]);

  // Countdown timer
  useEffect(() => {
    if (visible && currentRing) {
      setTimeLeft(currentRing.timeoutSeconds || 30);

      timerIntervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
      };
    }
  }, [visible, currentRingIndex, currentRing]);

  const handleTimeout = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    Alert.alert(
      '⏰ Time Expired',
      'You did not respond to the random ring in time. Your offline attendance time will be limited.',
      [
        {
          text: 'OK',
          onPress: () => {
            onTimeout(verifiedRings);
            resetDialog();
          }
        }
      ]
    );
  };

  const handleVerify = () => {
    if (!currentRing) return;

    // Add to verified rings
    const newVerifiedRings = [...verifiedRings, currentRing.ringId];
    setVerifiedRings(newVerifiedRings);

    // Clear timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    // Check if more rings to verify
    if (currentRingIndex < missedRings.length - 1) {
      // Move to next ring
      setCurrentRingIndex(currentRingIndex + 1);
    } else {
      // All rings verified
      Alert.alert(
        '✅ Verification Complete',
        'All random rings verified successfully. Your full offline attendance time has been accepted.',
        [
          {
            text: 'OK',
            onPress: () => {
              onVerify(newVerifiedRings);
              resetDialog();
            }
          }
        ]
      );
    }
  };

  const handleSkip = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    Alert.alert(
      '⚠️ Skip Verification?',
      'If you skip, your offline attendance time will be limited to the time before this random ring.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            // Restart timer
            setTimeLeft(currentRing.timeoutSeconds || 30);
          }
        },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            onTimeout(verifiedRings);
            resetDialog();
          }
        }
      ]
    );
  };

  const resetDialog = () => {
    setCurrentRingIndex(0);
    setTimeLeft(30);
    setVerifiedRings([]);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    onClose();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (!visible || !currentRing) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleSkip}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.dialog,
            { backgroundColor: theme.cardBackground },
            { transform: [{ scale: scaleAnim }] }
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Text style={styles.icon}>🔔</Text>
            </Animated.View>
            <Text style={[styles.title, { color: theme.text }]}>
              Missed Random Ring
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              You were offline when this ring was triggered
            </Text>
          </View>

          {/* Ring Info */}
          <View style={[styles.infoCard, { backgroundColor: theme.background }]}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Time:
              </Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>
                {formatDateTime(currentRing.triggeredAt)}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Subject:
              </Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>
                {currentRing.subject}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Room:
              </Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>
                {currentRing.room}
              </Text>
            </View>
          </View>

          {/* Progress */}
          {missedRings.length > 1 && (
            <View style={styles.progressContainer}>
              <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                Ring {currentRingIndex + 1} of {missedRings.length}
              </Text>
              <View style={styles.progressBar}>
                {missedRings.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.progressDot,
                      {
                        backgroundColor:
                          index <= currentRingIndex
                            ? theme.primary
                            : theme.border
                      }
                    ]}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Timer */}
          <View style={[styles.timerContainer, { borderColor: theme.border }]}>
            <Text style={[styles.timerLabel, { color: theme.textSecondary }]}>
              Time to respond:
            </Text>
            <Text
              style={[
                styles.timerValue,
                {
                  color: timeLeft <= 10 ? '#ff4444' : theme.primary
                }
              ]}
            >
              {formatTime(timeLeft)}
            </Text>
          </View>

          {/* Warning */}
          <View style={[styles.warningBox, { backgroundColor: '#fff3cd' }]}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>
              Respond now to verify your presence during this time. If you don't
              respond, your offline attendance will be limited.
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.skipButton, { borderColor: theme.border }]}
              onPress={handleSkip}
            >
              <Text style={[styles.buttonText, { color: theme.textSecondary }]}>
                Skip
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.verifyButton, { backgroundColor: theme.primary }]}
              onPress={handleVerify}
            >
              <Text style={[styles.buttonText, { color: '#000' }]}>
                ✓ I'm Present
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  progressText: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  timerValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  warningBox: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  warningIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    borderWidth: 2,
  },
  verifyButton: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default RetroactiveRandomRingDialog;
