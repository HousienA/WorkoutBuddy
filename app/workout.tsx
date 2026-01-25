/**
 * workout.tsx
 * 
 * The active workout screen where users perform their workout.
 * Displays exercises, tracks completed sets, and manages the rest timer.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ExerciseInfoModal } from '../src/components/ExerciseInfoModal';
import { FinishWorkoutModal } from '../src/components/FinishWorkoutModal';
import RestTimer, { RestTimerRef } from '../src/components/RestTimer';
import { useWorkout } from '../src/context/WorkoutContext';
import { Exercise } from '../src/models/types';

export default function WorkoutScreen() {
  const { templateId } = useLocalSearchParams();
  const router = useRouter();
  const { getTemplate, finishWorkout, updateTemplate } = useWorkout();
  const timerRef = useRef<RestTimerRef>(null);

  const initialTemplate = getTemplate(templateId as string);

  // Local state for exercises to allow editing during workout
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const [completedSets, setCompletedSets] = useState<Record<string, number>>({});
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [finishModalVisible, setFinishModalVisible] = useState(false);

  useEffect(() => {
    if (initialTemplate) {
      // Deep copy of exercises to avoid direct mutation issues and allow local edits
      setExercises(JSON.parse(JSON.stringify(initialTemplate.exercises)));
    }
  }, [initialTemplate]);

  if (!initialTemplate) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Workout not found!</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.button}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleInfoPress = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setModalVisible(true);
  };

  const handleSetComplete = (exerciseId: string) => {
    setCompletedSets(prev => ({
      ...prev,
      [exerciseId]: (prev[exerciseId] || 0) + 1
    }));
    // Auto-start timer
    if (timerRef.current) {
      timerRef.current.start();
    }
    // Dismiss keyboard if open
    Keyboard.dismiss();
  };

  const updateSetData = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: string) => {
    setExercises(currentExercises => {
      return currentExercises.map(ex => {
        if (ex.id === exerciseId && ex.setsData) {
          const newSets = [...ex.setsData];
          // Ensure set exists
          if (!newSets[setIndex]) return ex;

          newSets[setIndex] = { ...newSets[setIndex], [field]: parseFloat(value) || 0 };
          return { ...ex, setsData: newSets };
        }
        return ex;
      });
    });
  };

  const onFinishPress = () => {
    setFinishModalVisible(true);
  };

  const handleFinalSave = (data: { rating: number; notes: string; name: string }) => {
    setFinishModalVisible(false);

    // 1. Update the original template with the new exercise data (weights/reps) for next time
    const limit = (val: number) => isNaN(val) ? 0 : val;

    const sanitizedExercises = exercises.map(ex => ({
      ...ex,
      setsData: ex.setsData?.map(s => ({
        weight: limit(s.weight),
        reps: limit(s.reps)
      }))
    }));

    updateTemplate(initialTemplate.id, { exercises: sanitizedExercises });

    // 2. Finish workout with extra data
    finishWorkout({
      ...initialTemplate,
      exercises: sanitizedExercises,
      // Helper properties that might be used by finishWorkout or just passed through
    }, data); // We need to update finishWorkout signature or pass partial object? 
    // Actually finishWorkout in Context expects (template). We should update Context or just pass properties attached.
    // Ideally we pass a combined object.

    // Quick fix: Attach them to the template temporarily or update Context.
    // Let's look at Context again.

    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{initialTemplate.name}</Text>

      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.exerciseCard}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => handleInfoPress(item)}>
                <Text style={styles.exerciseName}>{item.name}</Text>
              </TouchableOpacity>
              <Text style={styles.completedCount}>
                {completedSets[item.id] || 0} / {item.targetSets} sets done
              </Text>
            </View>

            <View style={styles.setsContainer}>
              {item.setsData?.map((set, index) => (
                <View key={index} style={styles.validSetRow}>
                  <Text style={styles.setLabel}>Set {index + 1}</Text>
                  <View style={styles.inputGroup}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="kg"
                      defaultValue={String(set.weight)}
                      onChangeText={(val) => updateSetData(item.id, index, 'weight', val)}
                    />
                    <Text style={styles.unitText}>kg</Text>
                  </View>
                  <View style={styles.inputGroup}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="reps"
                      defaultValue={String(set.reps)}
                      onChangeText={(val) => updateSetData(item.id, index, 'reps', val)}
                    />
                    <Text style={styles.unitText}>reps</Text>
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.checkButton}
              onPress={() => handleSetComplete(item.id)}
            >
              <Text style={styles.checkText}>Complete Set</Text>
            </TouchableOpacity>

          </View>
        )}
      />
      <RestTimer ref={timerRef} />

      <TouchableOpacity style={styles.finishButton} onPress={onFinishPress}>
        <Text style={styles.finishText}>Finish Workout</Text>
      </TouchableOpacity>

      <ExerciseInfoModal
        exercise={selectedExercise}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />

      <FinishWorkoutModal
        visible={finishModalVisible}
        onClose={() => setFinishModalVisible(false)}
        onSave={handleFinalSave}
        defaultName={`${initialTemplate.name} - ${new Date().toLocaleDateString()}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  errorText: { fontSize: 18, color: 'red', textAlign: 'center', marginTop: 50 },
  exerciseCard: {
    padding: 15,
    backgroundColor: '#f8f9fa',
    marginBottom: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee'
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  exerciseName: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  completedCount: { fontSize: 14, color: '#666' },

  setsContainer: { marginBottom: 15 },
  validSetRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, justifyContent: 'space-between' },
  setLabel: { width: 50, fontWeight: 'bold', color: '#555' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 5 },
  input: { padding: 8, width: 60, textAlign: 'center' },
  unitText: { marginRight: 5, color: '#999', fontSize: 12 },

  checkButton: { backgroundColor: '#4CD964', padding: 12, borderRadius: 8, alignItems: 'center' },
  checkText: { color: 'white', fontWeight: 'bold' },

  finishButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10
  },
  finishText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  button: { padding: 10, backgroundColor: '#ddd', alignSelf: 'center', marginTop: 20 },
  buttonText: { fontSize: 16 }
});
