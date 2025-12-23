import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function WeeklyStatsChart() {
  // Hårdkodad data (här skulle man hämta riktig data från sparade pass senare)
  const pieData = [
    { name: 'Chest', population: 30, color: '#FF3B30', legendFontColor: '#7F7F7F', legendFontSize: 12 },
    { name: 'Back', population: 25, color: '#007AFF', legendFontColor: '#7F7F7F', legendFontSize: 12 },
    { name: 'Legs', population: 20, color: '#4CD964', legendFontColor: '#7F7F7F', legendFontSize: 12 },
    { name: 'Arms', population: 15, color: '#FFCC00', legendFontColor: '#7F7F7F', legendFontSize: 12 },
    { name: 'Shoulders', population: 10, color: '#5856D6', legendFontColor: '#7F7F7F', legendFontSize: 12 },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Muscle Group Breakdown</Text>
      <PieChart
        data={pieData}
        width={screenWidth - 40}
        height={220}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor={'population'}
        backgroundColor={'transparent'}
        paddingLeft={'15'}
        center={[10, 0]}
        absolute
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    backgroundColor: 'white', 
    borderRadius: 16, 
    padding: 10, 
    marginVertical: 10,
    elevation: 3 
  },
  header: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' }
});
