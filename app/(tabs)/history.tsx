import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, LayoutAnimation, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import { useWorkout } from '../../src/context/WorkoutContext';

if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function HistoryScreen() {
    const { completedWorkouts } = useWorkout();
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const toggleExpand = (id: string) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedId(expandedId === id ? null : id);
    };

    // Sort by date descending
    const sortedWorkouts = [...completedWorkouts].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getRatingColor = (rating?: number) => {
        if (!rating) return '#ccc';
        if (rating >= 8) return '#FF3B30'; // Hard
        if (rating >= 5) return '#FF9500'; // Medium
        return '#4CD964'; // Easy
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Workout History</Text>

            <FlatList
                data={sortedWorkouts}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No completed workouts yet.</Text>
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => toggleExpand(item.id)}
                        activeOpacity={0.9}
                    >
                        <View style={styles.header}>
                            <View style={styles.headerLeft}>
                                <Text style={styles.workoutName}>{item.name || item.templateName}</Text>
                                <Text style={styles.date}>{formatDate(item.date)}</Text>
                            </View>
                            {item.rating && (
                                <View style={[styles.ratingBadge, { backgroundColor: getRatingColor(item.rating) }]}>
                                    <Text style={styles.ratingText}>{item.rating}</Text>
                                </View>
                            )}
                        </View>

                        {expandedId === item.id && (
                            <View style={styles.details}>
                                {item.notes ? (
                                    <View style={styles.noteContainer}>
                                        <Text style={styles.noteLabel}>Notes:</Text>
                                        <Text style={styles.noteText}>{item.notes}</Text>
                                    </View>
                                ) : null}

                                <Text style={styles.exercisesLabel}>Exercises:</Text>
                                {item.exercises?.map((ex: any, idx: number) => (
                                    <Text key={idx} style={styles.exerciseText}>
                                        • {ex.name}
                                        {ex.setsData ? ` (${ex.setsData.length} sets)` : ''}
                                    </Text>
                                ))}
                            </View>
                        )}

                        <View style={styles.chevron}>
                            <Ionicons
                                name={expandedId === item.id ? "chevron-up" : "chevron-down"}
                                size={20}
                                color="#999"
                            />
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f5f5f5' },
    title: { fontSize: 32, fontWeight: 'bold', marginBottom: 20, color: '#333' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
    card: { backgroundColor: 'white', borderRadius: 12, marginBottom: 12, padding: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerLeft: { flex: 1 },
    workoutName: { fontSize: 18, fontWeight: '600', color: '#333' },
    date: { fontSize: 13, color: '#888', marginTop: 2 },
    ratingBadge: { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    ratingText: { color: 'white', fontWeight: 'bold' },
    details: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
    noteContainer: { marginBottom: 10, backgroundColor: '#fffbe6', padding: 10, borderRadius: 8 },
    noteLabel: { fontWeight: 'bold', fontSize: 12, color: '#d48806', marginBottom: 2 },
    noteText: { color: '#555', fontStyle: 'italic' },
    exercisesLabel: { fontWeight: '600', marginBottom: 5, marginTop: 5 },
    exerciseText: { color: '#666', marginBottom: 2 },
    chevron: { alignItems: 'center', marginTop: 5 }
});
