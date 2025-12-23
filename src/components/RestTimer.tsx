import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function RestTimer() {
  const [seconds, setSeconds] = useState(60); 
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0) {
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSeconds(60);
  };

  const addTime = () => setSeconds(s => s + 10);
  const removeTime = () => setSeconds(s => Math.max(0, s - 10));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Rest Timer</Text>
      <Text style={styles.time}>{seconds}s</Text>
      
      <View style={styles.controls}>
        <TouchableOpacity onPress={removeTime} style={styles.smallButton}><Text>-</Text></TouchableOpacity>
        <TouchableOpacity 
          style={[styles.mainButton, isActive ? styles.stop : styles.start]} 
          onPress={toggleTimer}
        >
          <Text style={styles.btnText}>{isActive ? 'PAUSE' : 'START REST'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={addTime} style={styles.smallButton}><Text>+</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    alignItems: 'center',
  },
  label: { color: '#bbb', fontSize: 12, textTransform: 'uppercase' },
  time: { color: 'white', fontSize: 36, fontWeight: 'bold', marginVertical: 5 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mainButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, minWidth: 100, alignItems: 'center' },
  start: { backgroundColor: '#007AFF' },
  stop: { backgroundColor: '#FF3B30' },
  btnText: { color: 'white', fontWeight: 'bold' },
  smallButton: { backgroundColor: '#555', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
});
