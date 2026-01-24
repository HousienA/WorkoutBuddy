import { useWorkout } from '@/src/context/WorkoutContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Dimensions, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function StatsScreen() {
  const { completedWorkouts } = useWorkout();

  const [currentWeight, setCurrentWeight] = useState('');
  const [weightHistory, setWeightHistory] = useState<{ date: string, weight: string }[]>([]);
  const [range, setRange] = useState<'Weekly' | 'Monthly'>('Weekly');

  // Progress Chart State
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [exerciseSelectorVisible, setExerciseSelectorVisible] = useState(false);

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

  const chartData = useMemo(() => {
    // 1. Tidsfiltrering
    const now = new Date();
    // Återställ klockslag för att inkludera hela dagar
    now.setHours(23, 59, 59, 999);

    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(now.getDate() - 7);
    oneWeekAgo.setHours(0, 0, 0, 0);

    const oneMonthAgo = new Date(now);
    oneMonthAgo.setDate(now.getDate() - 30);
    oneMonthAgo.setHours(0, 0, 0, 0);

    const cutoff = range === 'Weekly' ? oneWeekAgo : oneMonthAgo;

    // Filtrera pass baserat på datum
    const filteredWorkouts = completedWorkouts.filter(w => {
      const workoutDate = new Date(w.date);
      return workoutDate >= cutoff && workoutDate <= now;
    });

    // 2. Räkna set för varje muskelgrupp
    const counts: Record<string, number> = {
      Legs: 0,
      Chest: 0,
      Back: 0,
      Shoulders: 0,
      Biceps: 0,
      Triceps: 0,
      Abs: 0,
      Other: 0
    };

    filteredWorkouts.forEach(w => {
      if (w.exercises && w.exercises.length > 0) {
        w.exercises.forEach((ex: any) => {
          // Räkna antal set (prioritera utförda set, fallback till planerat)
          const sets = (ex.setsData && ex.setsData.length > 0) ? ex.setsData.length : (ex.targetSets || 0);

          // Normalisera strängar för sökning
          const target = (ex.target || "").toLowerCase();
          const bodyPart = (ex.bodyPart || "").toLowerCase();
          const name = (ex.name || "").toLowerCase();

          // --- LOGIK FÖR KATEGORISERING ---

          // TRICEPS (Måste ligga före Arms/Shoulders för att inte missas)
          if (target.includes('tricep') || name.includes('tricep') || name.includes('skull') || name.includes('dips') || name.includes('extension')) {
            counts.Triceps += sets;
          }
          // BICEPS
          else if (target.includes('bicep') || name.includes('curl') || name.includes('chin')) {
            counts.Biceps += sets;
          }
          // CHEST (Bröst)
          else if (target.includes('pectoral') || bodyPart.includes('chest') || name.includes('bench') || name.includes('chest') || name.includes('press') && !name.includes('shoulder')) {
            counts.Chest += sets;
          }
          // SHOULDERS (Axlar)
          else if (target.includes('delt') || bodyPart.includes('shoulder') || name.includes('shoulder') || name.includes('military') || name.includes('lateral') || name.includes('raise')) {
            counts.Shoulders += sets;
          }
          // BACK (Rygg)
          else if (target.includes('lat') || target.includes('spine') || target.includes('trap') || bodyPart.includes('back') || name.includes('row') || name.includes('pull')) {
            counts.Back += sets;
          }
          // LEGS (Ben)
          else if (target.includes('quad') || target.includes('hamstring') || target.includes('glute') || target.includes('calv') || bodyPart.includes('leg') || bodyPart.includes('thigh') || name.includes('squat') || name.includes('deadlift') || name.includes('lunge')) {
            counts.Legs += sets;
          }
          // ABS (Mage)
          else if (bodyPart.includes('waist') || target.includes('abs') || name.includes('crunch') || name.includes('plank')) {
            counts.Abs += sets;
          }
          // ÖVRIGT
          else {
            counts.Other += sets;
          }
        });
      } else if (w.muscles) {
        // Fallback för gamla pass utan detaljerad data
        const muscles = w.muscles.toLowerCase();
        if (muscles.includes('legs')) counts.Legs += 3;
        else if (muscles.includes('chest')) counts.Chest += 3;
        else if (muscles.includes('back')) counts.Back += 3;
        else if (muscles.includes('shoulder')) counts.Shoulders += 3;
        else if (muscles.includes('bicep')) counts.Biceps += 3;
        else if (muscles.includes('tricep')) counts.Triceps += 3;
        else counts.Other += 3;
      }
    });

    // 3. Formatera data för grafen
    // Filtrera bort kategorier med 0 set för att hålla grafen ren
    const labels = Object.keys(counts).filter(key => counts[key] > 0);
    const data = labels.map(key => counts[key]);

    if (labels.length === 0) {
      return { labels: ["No Data"], datasets: [{ data: [0] }] };
    }

    return {
      labels,
      datasets: [{ data }]
    };

  }, [completedWorkouts, range]);

  // --- PROGRESS CHART LOGIC ---

  // Get unique exercise names from history
  const availableExercises = useMemo(() => {
    const names = new Set<string>();
    completedWorkouts.forEach(w => {
      w.exercises?.forEach((ex: any) => {
        if (ex.name) names.add(ex.name);
      });
    });
    return Array.from(names).sort();
  }, [completedWorkouts]);

  // Determine progress data for selected exercise
  const progressData = useMemo(() => {
    if (!selectedExercise) return null;

    // 1. Find all occurrences
    const dataPoints: { date: Date, maxWeight: number }[] = [];

    completedWorkouts.forEach(w => {
      const workoutDate = new Date(w.date);
      w.exercises?.forEach((ex: any) => {
        if (ex.name === selectedExercise) {
          // Find max weight for this session
          let maxW = 0;
          if (ex.setsData) {
            ex.setsData.forEach((s: any) => {
              const weight = parseFloat(s.weight) || 0;
              if (weight > maxW) maxW = weight;
            });
          } else {
            maxW = parseFloat(ex.weight) || 0;
          }

          if (maxW > 0) {
            dataPoints.push({ date: workoutDate, maxWeight: maxW });
          }
        }
      });
    });

    // 2. Sort by date
    dataPoints.sort((a, b) => a.date.getTime() - b.date.getTime());

    // 3. Take last 6 sessions for readability (or more if needed)
    const recentPoints = dataPoints.slice(-6);

    if (recentPoints.length < 2) return null; // Need at least 2 points for a line

    return {
      labels: recentPoints.map(p => `${p.date.getDate()}/${p.date.getMonth() + 1}`),
      datasets: [
        {
          data: recentPoints.map(p => p.maxWeight),
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          strokeWidth: 2
        }
      ],
      legend: ["Max Weight (kg)"]
    };
  }, [selectedExercise, completedWorkouts]);


  // Initialize selected exercise if available and none selected
  useEffect(() => {
    if (!selectedExercise && availableExercises.length > 0) {
      setSelectedExercise(availableExercises[0]);
    }
  }, [availableExercises]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Your Progress</Text>

      {/* STATS KORT - Training Distribution */}
      <View style={styles.statsCard}>
        <View style={styles.statsHeader}>
          <View style={styles.statsTitleRow}>
            <Ionicons name="bar-chart" size={24} color="#007AFF" />
            <Text style={styles.statsTitle}>Training Distribution</Text>
          </View>
          <View style={styles.rangeSelector}>
            <TouchableOpacity onPress={() => setRange('Weekly')}>
              <Text style={[styles.rangeText, range === 'Weekly' && styles.rangeActive]}>Weekly</Text>
            </TouchableOpacity>
            <Text style={styles.rangeDivider}>|</Text>
            <TouchableOpacity onPress={() => setRange('Monthly')}>
              <Text style={[styles.rangeText, range === 'Monthly' && styles.rangeActive]}>Monthly</Text>
            </TouchableOpacity>
          </View>
        </View>

        <BarChart
          data={chartData}
          width={SCREEN_WIDTH - 60}
          height={260} // Increased height for labels
          yAxisLabel=""
          yAxisSuffix=""
          fromZero={true}
          showValuesOnTopOfBars={true}
          verticalLabelRotation={30} // ROTATED LABELS
          chartConfig={{
            backgroundColor: "#fff",
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            barPercentage: 0.7,
            fillShadowGradient: '#2196F3',
            fillShadowGradientOpacity: 1,
            propsForBackgroundLines: {
              strokeWidth: 1,
              stroke: "#e3e3e3",
              strokeDasharray: ""
            }
          }}
          style={{ marginVertical: 8, borderRadius: 16, paddingRight: 0 }}
        />
        <Text style={styles.statsText}>
          {chartData.datasets[0].data.reduce((a, b) => a + b, 0)} muscle hits in this period ({range})
        </Text>
      </View>

      {/* EXERCISE PROGRESS CHART (NEW) */}
      <View style={styles.statsCard}>
        <View style={styles.statsHeader}>
          <View style={styles.statsTitleRow}>
            <Ionicons name="trending-up" size={24} color="#4CD964" />
            <Text style={styles.statsTitle}>Exercise Progress</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.selectorButton}
          onPress={() => setExerciseSelectorVisible(true)}
        >
          <Text style={styles.selectorText}>{selectedExercise || "Select Exercise"}</Text>
          <Ionicons name="chevron-down" size={20} color="#666" />
        </TouchableOpacity>

        {progressData ? (
          <LineChart
            data={progressData}
            width={SCREEN_WIDTH - 60}
            height={220}
            verticalLabelRotation={0}
            chartConfig={{
              backgroundColor: "#ffffff",
              backgroundGradientFrom: "#ffffff",
              backgroundGradientTo: "#ffffff",
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: "5",
                strokeWidth: "2",
                stroke: "#007AFF"
              }
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        ) : (
          <Text style={styles.noDataText}>
            {selectedExercise
              ? "Not enough data to show progress yet (need at least 2 sessions)."
              : "Complete functionality available when you log workouts."}
          </Text>
        )}
      </View>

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

      {/* EXERCISE SELECTOR MODAL */}
      <Modal visible={exerciseSelectorVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Exercise</Text>
            <FlatList
              data={availableExercises}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedExercise(item);
                    setExerciseSelectorVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                  {selectedExercise === item && <Ionicons name="checkmark" size={20} color="#007AFF" />}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setExerciseSelectorVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 100 },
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
  statLabel: { fontSize: 10, color: '#888', textTransform: 'uppercase', marginTop: 5 },

  // Chart styles
  statsCard: { backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  statsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statsTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statsTitle: { fontSize: 18, fontWeight: '600' },
  rangeSelector: { flexDirection: 'row', alignItems: 'center' },
  rangeText: { fontSize: 14, color: '#999', paddingHorizontal: 5 },
  rangeActive: { color: '#007AFF', fontWeight: 'bold' },
  rangeDivider: { color: '#ddd' },
  statsText: { fontSize: 14, color: '#666', marginTop: 10, textAlign: 'center' },

  // Progress Chart specific
  selectorButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8f9fa', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  selectorText: { fontSize: 16, color: '#333' },
  noDataText: { fontSize: 14, color: '#999', textAlign: 'center', marginVertical: 20, fontStyle: 'italic' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 20, padding: 20, maxHeight: '70%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  modalItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' },
  modalItemText: { fontSize: 16 },
  closeButton: { marginTop: 20, backgroundColor: '#007AFF', padding: 15, borderRadius: 12, alignItems: 'center' },
  closeButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
