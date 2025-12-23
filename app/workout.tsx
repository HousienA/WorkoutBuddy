import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WORKOUT_TEMPLATES } from '../src/data/dummyData';
import { useState } from 'react';
import RestTimer from '../src/components/RestTimer';

export default function WorkoutScreen() {
  const { templateId } = useLocalSearchParams();
  const router = useRouter();
  

  const template = WORKOUT_TEMPLATES.find(t => t.id === templateId);
  

  const [completedSets, setCompletedSets] = useState<Record<string, number>>({});

  if (!template) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Workout not found!</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.button}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSetComplete = (exerciseId: string) => {
    setCompletedSets(prev => ({
      ...prev,
      [exerciseId]: (prev[exerciseId] || 0) + 1
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{template.name}</Text>
      
      <FlatList
        data={template.exercises}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.exerciseCard}>
            <Text style={styles.exerciseName}>{item.name}</Text>
            <Text style={styles.exerciseDetails}>{item.sets} sets x {item.reps} reps @ {item.weight}kg</Text>
            
            <View style={styles.setRow}>
              <Text>Completed: {completedSets[item.id] || 0} / {item.sets}</Text>
              <TouchableOpacity 
                style={styles.checkButton} 
                onPress={() => handleSetComplete(item.id)}
              >
                <Text style={styles.checkText}>+ Set</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
        <RestTimer />

      <TouchableOpacity style={styles.finishButton} onPress={() => router.back()}>
        <Text style={styles.finishText}>Finish Workout</Text>
      </TouchableOpacity>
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
  exerciseName: { fontSize: 18, fontWeight: 'bold' },
  exerciseDetails: { fontSize: 14, color: '#666', marginVertical: 5 },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  checkButton: { backgroundColor: '#4CD964', padding: 8, borderRadius: 5 },
  checkText: { color: 'white', fontWeight: 'bold' },
  finishButton: { 
    backgroundColor: '#007AFF', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginTop: 20 
  },
  finishText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  button: { padding: 10, backgroundColor: '#ddd', alignSelf: 'center', marginTop: 20 },
  buttonText: { fontSize: 16 }
});
