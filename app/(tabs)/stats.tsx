import { StyleSheet, ScrollView, View, Text } from 'react-native';
import WeeklyStatsChart from '../../src/components/WeeklyStatsChart';

export default function StatsScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Your Progress</Text>
      
      {/* Sektion 1: Veckans fördelning */}
      <Text style={styles.sectionTitle}>Weekly Volume</Text>
      <WeeklyStatsChart />

      {/* Sektion 2: Bodyweight Tracker (Placeholder) */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bodyweight Tracker</Text>
        <Text style={styles.placeholderText}>Latest: 78.5 kg (-0.5 kg)</Text>
        <View style={{height: 100, backgroundColor: '#f0f0f0', borderRadius: 8, marginTop: 10, justifyContent: 'center', alignItems: 'center'}}>
           <Text style={{color: '#999'}}>Line Graph Placeholder</Text>
        </View>
      </View>

      {/* Sektion 3: Snabbfakta */}
      <View style={styles.row}>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>12</Text>
           <Text style={styles.statLabel}>Workouts</Text>
        </View>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>4.5h</Text>
           <Text style={styles.statLabel}>Time</Text>
        </View>
        <View style={styles.statBox}>
           <Text style={styles.statNumber}>15k</Text>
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
  sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 10, color: '#555' },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 20, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  placeholderText: { fontSize: 16, color: '#666' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { backgroundColor: 'white', width: '31%', padding: 15, borderRadius: 10, alignItems: 'center', elevation: 2 },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#007AFF' },
  statLabel: { fontSize: 12, color: '#888', textTransform: 'uppercase', marginTop: 5 }
});
