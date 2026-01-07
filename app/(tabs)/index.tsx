import { useWorkout } from '@/src/context/WorkoutContext';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  // Hämta funktioner från Context
  const { templates, copyTemplate, createTemplate, deleteTemplate } = useWorkout();

  const handleCopy = (id: string) => {
    copyTemplate(id);
  };

  const handleEdit = (id: string) => {
    router.push(`/template/${id}/edit`);
  };

  const handleCreateNew = () => {
    const newId = createTemplate(); 
    router.push(`/template/${newId}/edit`); 
  };

  // Enkel version: Raderar direkt utan krånglig Alert-ruta
  const handleDelete = (id: string) => {
    console.log("UI: Deleting template directly:", id);
    deleteTemplate(id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome Back!</Text>
        <Text style={styles.subtitle}>Ready to crush a workout?</Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statsRow}>
          <Ionicons name="bar-chart" size={24} color="#007AFF" />
          <Text style={styles.statsTitle}>Weekly Activity</Text>
        </View>
        <Text style={styles.statsText}>3 Workouts completed this week</Text>
      </View>

      <Text style={styles.sectionHeader}>My Templates</Text>

      <FlatList
        data={templates}
        keyExtractor={(item) => String(item.id)} // Säkerställer sträng-ID
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <Link href={{ pathname: "/workout", params: { templateId: item.id } }} asChild>
              <TouchableOpacity style={styles.templateCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.templateName}>{item.name}</Text>
                  <Text style={styles.templateMuscles}>{item.muscles || 'Mixed'}</Text>
                </View>
                <View style={styles.exerciseBadge}>
                  <Text style={styles.badgeText}>{item.exercises?.length || 0} exercises</Text>
                  <Ionicons name="chevron-forward" size={20} color="#999" />
                </View>
              </TouchableOpacity>
            </Link>

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.iconButton} onPress={() => handleEdit(String(item.id))}>
                <Ionicons name="pencil" size={20} color="#007AFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={() => handleCopy(String(item.id))}>
                <Ionicons name="copy-outline" size={20} color="#007AFF" />
              </TouchableOpacity>
              
              {/* DELETE-KNAPPEN */}
              <TouchableOpacity style={styles.iconButton} onPress={() => handleDelete(String(item.id))}>
               <Ionicons name="trash-outline" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={handleCreateNew}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  header: { marginTop: 40, marginBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1c1c1e' },
  subtitle: { fontSize: 18, color: '#636366', marginTop: 5 },
  statsCard: { backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  statsTitle: { fontSize: 18, fontWeight: '600', marginLeft: 10 },
  statsText: { fontSize: 16, color: '#666' },
  sectionHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, color: '#1c1c1e' },
  listContent: { paddingBottom: 80 },
  cardContainer: { marginBottom: 12, backgroundColor: 'white', borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, flexDirection: 'row', alignItems: 'center', paddingRight: 10 },
  templateCard: { flex: 1, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  templateName: { fontSize: 18, fontWeight: '600', color: '#000' },
  templateMuscles: { fontSize: 14, color: '#8e8e93', marginTop: 4 },
  exerciseBadge: { flexDirection: 'row', alignItems: 'center' },
  badgeText: { fontSize: 14, color: '#007AFF', marginRight: 8, fontWeight: '500' },
  actionButtons: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { padding: 8, marginLeft: 2 },
  fab: { position: 'absolute', right: 20, bottom: 30, backgroundColor: '#007AFF', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#007AFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
});
