import { useWorkout } from '@/src/context/WorkoutContext';
import { useExerciseSearchViewModel } from '@/src/viewmodels/useExerciseSearchViewModel';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SearchExerciseScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const templateId = params.templateId as string;

    const { query, results, isLoading, search } = useExerciseSearchViewModel();
    const { getTemplate, updateTemplate } = useWorkout();

    const handleAddExercise = (exercise: any) => {
        const template = getTemplate(templateId);
        if (template) {
            const newExercise = {
                ...exercise,
                id: `${exercise.id}-${Date.now()}`,
                targetSets: 3,
                setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 0 }))
            };
            const updatedExercises = [...template.exercises, newExercise];
            updateTemplate(templateId, { exercises: updatedExercises });
            router.back();
        }
    };

    const handleManualAdd = () => {
        const template = getTemplate(templateId);
        if (template) {
            const newExercise = {
                id: `custom-${Date.now()}`,
                name: query || "Custom Exercise",
                bodyPart: "custom",
                targetSets: 3,
                setsData: Array.from({ length: 3 }, () => ({ reps: 10, weight: 0 }))
            };
            const updatedExercises = [...template.exercises, newExercise];
            updateTemplate(templateId, { exercises: updatedExercises });
            router.back();
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Search exercise' }} />
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search exercises (e.g., Bench Press)"
                    value={query}
                    onChangeText={search}
                    autoFocus
                />
            </View>

            {isLoading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={
                        query.length > 2 ? (
                            <View style={styles.emptyContainer}>
                                <Text>No results found.</Text>
                                <TouchableOpacity onPress={handleManualAdd} style={styles.manualButton}>
                                    <Text style={styles.manualButtonText}>Add "{query}" manually</Text>
                                </TouchableOpacity>
                            </View>
                        ) : null
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.item} onPress={() => handleAddExercise(item)}>
                            {item.gifUrl ? (
                                <Image source={{ uri: item.gifUrl }} style={styles.itemImage} />
                            ) : (
                                <View style={styles.placeholderImage}>
                                    <Ionicons name="barbell-outline" size={24} color="#ccc" />
                                </View>
                            )}
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>{item.name}</Text>
                                <Text style={styles.itemMeta}>
                                    {[item.bodyPart, item.target].filter((s): s is string => !!s).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' • ')}
                                </Text>
                            </View>
                            <Ionicons name="add-circle-outline" size={24} color="#007AFF" />
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', padding: 20 },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        borderRadius: 10,
        paddingHorizontal: 10,
        marginBottom: 20,
        height: 50,
    },
    searchIcon: { marginRight: 10 },
    searchInput: { flex: 1, height: '100%', fontSize: 16 },
    item: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        flexDirection: 'row',
        alignItems: 'center'
    },
    itemImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 15,
        backgroundColor: '#f0f0f0'
    },
    placeholderImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 15,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center'
    },
    itemInfo: {
        flex: 1
    },
    itemName: { fontSize: 16, fontWeight: '600' },
    itemMeta: { fontSize: 12, color: '#666' },
    emptyContainer: { alignItems: 'center', marginTop: 20 },
    manualButton: { marginTop: 10, padding: 10, backgroundColor: '#007AFF', borderRadius: 5 },
    manualButtonText: { color: '#fff', fontWeight: '600' },
});
