import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, ScrollView, View, Text, TextInput, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useWorkout } from '@/src/context/WorkoutContext';

export default function StatsScreen() {
  const { completedWorkouts } = useWorkout();
  
  const [currentWeight, setCurrentWeight] = useState('');
  const [weightHistory, setWeightHistory] = useState<{ date: string, weight: string }[]>([]);

  useEffect(() => {
    loadWeights();
  }, []);

  const loadWeights = async () => {
    try {
      const stored = await AsyncStorage.getItem('bodyweight_history');
      if (stored) {
        setWeightHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const saveWeight = async () => {
    if (!currentWeight) return;

    const newEntry = { date: new Date().toLocaleDateString(), weight: currentWeight };
    const newHistory = [newEntry, ...weightHistory];

    setWeightHistory(newHistory);
    setCurrentWeight('');
    
    try {
      await AsyncStorage.setItem('bodyweight_history', JSON.stringify(newHistory));
    } catch (error) {
      console.error(error);
    }
  };

  const stats = useMemo(() => {
    const count = completedWorkouts.length;
    let totalVolume = 0;
    
    completedWorkouts.forEach(workout => {
        workout.exercises?.forEach((ex: any) => {
            const sets = ex.setsData || Array(ex.sets).fill({ weight: ex.weight, reps: ex.reps });
            sets.forEach((set: any) => {
                const weight = parseFloat(set.weight) || 0;
                const reps = parseFloat(set.reps) || 0;
                totalVolume += (weight * reps);
            });
        });
    });

    const formattedVolume = totalVolume >= 1000 
        ? (totalVolume / 1000).toFixed(1) + 'k' 
        : totalVolume.toString();

    const totalMinutes = count * 45; 
    const hours = (totalMinutes / 60).toFixed(1);

    return { count, volume: formattedVolume, hours };
  }, [completedWorkouts]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Your Progress</Text>
      
      {/* Bodyweight Tracker Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bodyweight Tracker</Text>
        
        <View style={styles.inputContainer}>
          <TextInput 
            value={currentWeight}
            onChangeText={setCurrentWeight}
            placeholder="kg"
            keyboardType="numeric"
            style={styles.input}
          />
          <TouchableOpacity onPress={saveWeight} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Log Weight</Text>
          </TouchableOpacity>
        </View>

        {weightHistory.length > 0 ? (
          <View style={styles.historyContainer}>
             <Text style={styles.latestText}>
               Latest: {weightHistory[0].weight} kg
             </Text>
             <Text style={styles.dateText}>{weightHistory[0].date}</Text>
          </View>
        ) : (
          <Text style={styles.placeholderText}>No weight logged yet.</Text>
        )}
      </View>

      {/* Stats Summary Section */}
      <View style={styles.row}>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>{stats.count}</Text>
           <Text style={styles.statLabel}>Workouts</Text>
        </View>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>{stats.hours}h</Text>
           <Text style={styles.statLabel}>Est. Time</Text>
        </View>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>{stats.volume}</Text>
           <Text style={styles.statLabel}>Volume (kg)</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingTop: 60 },
  pageTitle: { fontSize: 32, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 20, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  inputContainer: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, width: 80, backgroundColor: '#fff' },
  saveButton: { backgroundColor: '#007AFF', padding: 10, borderRadius: 8, justifyContent: 'center', flex: 1, alignItems: 'center' },
  saveButtonText: { color: 'white', fontWeight: 'bold' },
  historyContainer: { marginTop: 5 },
  latestText: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  dateText: { fontSize: 14, color: '#888', marginTop: 2 },
  placeholderText: { fontSize: 16, color: '#666', fontStyle: 'italic' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { backgroundColor: 'white', width: '31%', padding: 15, borderRadius: 10, alignItems: 'center', elevation: 2 },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#007AFF' },
  statLabel: { fontSize: 10, color: '#888', textTransform: 'uppercase', marginTop: 5 }
});
