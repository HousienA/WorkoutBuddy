import { useWorkout } from '@/src/context/WorkoutContext';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';

export default function HomeScreen() {
  const router = useRouter();
  const { templates, completedWorkouts, copyTemplate, createTemplate, deleteTemplate } = useWorkout();

  const [range, setRange] = useState<'Weekly' | 'Monthly'>('Weekly');

  const chartData = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const cutoff = range === 'Weekly' ? oneWeekAgo : oneMonthAgo;

    const filtered = completedWorkouts.filter(w => new Date(w.date) >= cutoff);

    const counts = {
      Legs: 0,
      Chest: 0,
      Back: 0,
      Shoulders: 0,
      Arms: 0
    };

    filtered.forEach(w => {
      if (w.exercises) {
        w.exercises.forEach((ex: any) => {
          const sets = ex.targetSets || (ex.setsData ? ex.setsData.length : 0) || 0;
          const target = (ex.bodyPart || ex.target || "").toLowerCase();

          if (target.includes('chest') || target.includes('pectoral')) counts.Chest += sets;
          else if (target.includes('back') || target.includes('lat') || target.includes('trap')) counts.Back += sets;
          else if (target.includes('leg') || target.includes('quad') || target.includes('hamstring') || target.includes('glute') || target.includes('calv') || target.includes('thigh')) counts.Legs += sets;
          else if (target.includes('shoulder') || target.includes('delt')) counts.Shoulders += sets;
          else if (target.includes('arm') || target.includes('bicep') || target.includes('tricep')) counts.Arms += sets;
          else {
            const name = (ex.name || "").toLowerCase();
            if (name.includes('bench')) counts.Chest += sets;
            else if (name.includes('squat') || name.includes('leg')) counts.Legs += sets;
            else if (name.includes('curl')) counts.Arms += sets;
          }
        });
      } else if (w.muscles) {
        const muscles = w.muscles.toLowerCase();
        if (muscles.includes('legs') || muscles.includes('quads')) counts.Legs += 3;
        if (muscles.includes('chest')) counts.Chest += 3;
        if (muscles.includes('back')) counts.Back += 3;
        if (muscles.includes('shoulders')) counts.Shoulders += 3;
        if (muscles.includes('arms') || muscles.includes('biceps')) counts.Arms += 3;
      }
    });

    return {
      labels: Object.keys(counts),
      datasets: [{ data: Object.values(counts) }]
    };

  }, [completedWorkouts, range]);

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
          width={Dimensions.get("window").width - 80}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: "#fff",
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            barPercentage: 0.7,
          }}
          style={{ marginVertical: 8, borderRadius: 16 }}
          fromZero
        />
        <Text style={styles.statsText}>{chartData.datasets[0].data.reduce((a, b) => a + b, 0)} muscle hits in this period ({range})</Text>
      </View>

      <Text style={styles.sectionHeader}>My Templates</Text>

      <FlatList
        data={templates}
        keyExtractor={(item) => String(item.id)}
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
  statsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statsTitleRow: { flexDirection: 'row', alignItems: 'center' },
  statsTitle: { fontSize: 18, fontWeight: '600', marginLeft: 10 },
  rangeSelector: { flexDirection: 'row', alignItems: 'center' },
  rangeText: { fontSize: 14, color: '#999', paddingHorizontal: 5 },
  rangeActive: { color: '#007AFF', fontWeight: 'bold' },
  rangeDivider: { color: '#ddd' },

  statsText: { fontSize: 14, color: '#666', marginTop: 10, textAlign: 'center' },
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
