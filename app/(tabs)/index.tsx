import { useWorkout } from '@/src/context/WorkoutContext';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';

export default function HomeScreen() {
  const router = useRouter();
  const { templates, completedWorkouts, copyTemplate, createTemplate, deleteTemplate } = useWorkout();

  // State för tidsperiod (Vecka/Månad)
  const [range, setRange] = useState<'Weekly' | 'Monthly'>('Weekly');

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

  // --- Handlers ---
  const handleCopy = (id: string) => copyTemplate(id);
  const handleEdit = (id: string) => router.push(`/template/${id}/edit`);
  const handleCreateNew = () => {
    const newId = createTemplate();
    router.push(`/template/${newId}/edit`);
  };
  const handleDelete = (id: string) => deleteTemplate(id);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome Back!</Text>
        <Text style={styles.subtitle}>Ready to crush a workout?</Text>
      </View>

      {/* STATS KORT */}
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
          fromZero={true}
          showValuesOnTopOfBars={true} // Visar siffran ovanför stapeln (hjälper dig se om det är mer än 33)
          chartConfig={{
            backgroundColor: "#fff",
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: { borderRadius: 16 },
            barPercentage: 0.6,
            fillShadowGradient: '#2196F3',
            fillShadowGradientOpacity: 1,
            propsForBackgroundLines: {
                strokeWidth: 1,
                stroke: "#e3e3e3",
                strokeDasharray: ""
            }
          }}
          style={{ marginVertical: 8, borderRadius: 16 }}
        />
        <Text style={styles.statsText}>
            {chartData.datasets[0].data.reduce((a, b) => a + b, 0)} muscle hits in this period ({range})
        </Text>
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
