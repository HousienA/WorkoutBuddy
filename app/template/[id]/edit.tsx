import { ExerciseInfoModal } from '@/src/components/ExerciseInfoModal';
import { useWorkout } from '@/src/context/WorkoutContext';
import { Exercise } from '@/src/models/types';
import { useEditTemplateViewModel } from '@/src/viewmodels/useEditTemplateViewModel';
import { Ionicons } from '@expo/vector-icons';
import { Link, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function EditTemplateScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const { template, removeExercise, addSet, removeSet, updateSet } = useEditTemplateViewModel(id as string);
    const { updateTemplate } = useWorkout();

    const [name, setName] = useState('');
    const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        if (template) {
            setName(template.name);
        }
    }, [template]);

    if (!template) {
        return <View style={styles.center}><Text>Template not found</Text></View>;
    }

    const handleInfoPress = (exercise: Exercise) => {
        setSelectedExercise(exercise);
        setModalVisible(true);
    };

    const handleNameChange = () => {
        if (name && name !== template.name) {
            console.log("Saving new name:", name);
            updateTemplate(id as string, { name: name });
        }
    };

    const handleDeleteExercise = (exerciseId: string) => {
        console.log("Deleting exercise:", exerciseId);
        removeExercise(exerciseId);
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: `Editing template ${name || '...'}` }} />
            <View style={styles.header}>
                <View>
                    <Text style={styles.label}>Template Name</Text>
                    <TextInput
                        style={styles.nameInput}
                        value={name}
                        onChangeText={setName}
                        onBlur={handleNameChange}
                        onSubmitEditing={handleNameChange}
                        placeholder="Name your workout"
                    />
                </View>

                <TouchableOpacity onPress={() => router.back()} style={styles.doneButton}>
                    <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={template.exercises}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={{ paddingBottom: 100 }}
                ListEmptyComponent={<Text style={styles.emptyText}>No exercises yet. Click Add below!</Text>}
                renderItem={({ item }) => (
                    <View style={styles.exerciseCard}>
                        <View style={styles.exerciseHeader}>
                            <TouchableOpacity style={{ flex: 1 }} onPress={() => handleInfoPress(item)}>
                                <Text style={styles.exerciseName}>{item.name}</Text>
                                <Text style={styles.exerciseSub}>{item.bodyPart} • {item.target}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDeleteExercise(String(item.id))}>
                                <Ionicons name="trash-outline" size={24} color="#FF3B30" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.setsContainer}>
                            <View style={styles.setRowHeader}>
                                <Text style={styles.colSet}>Set</Text>
                                <Text style={styles.colInput}>kg</Text>
                                <Text style={styles.colInput}>Reps</Text>
                                <View style={{ width: 24 }} />
                            </View>
                            {(item.setsData || []).map((set, index) => (
                                <View key={index} style={styles.setRow}>
                                    <View style={styles.setBadge}>
                                        <Text style={styles.setBadgeText}>{index + 1}</Text>
                                    </View>
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        value={String(set.weight)}
                                        onChangeText={(text) => updateSet(String(item.id), index, 'weight', Number(text) || 0)}
                                    />
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        value={String(set.reps)}
                                        onChangeText={(text) => updateSet(String(item.id), index, 'reps', Number(text) || 0)}
                                    />
                                    <TouchableOpacity onPress={() => removeSet(String(item.id), index)}>
                                        <Ionicons name="remove-circle-outline" size={24} color="#FF3B30" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity onPress={() => addSet(String(item.id))} style={styles.addSetButton}>
                            <Ionicons name="add-circle-outline" size={20} color="#007AFF" />
                            <Text style={styles.addSetText}>Add Set</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />

            <Link href={{ pathname: "/exercise/search", params: { templateId: id } }} asChild>
                <TouchableOpacity style={styles.fab}>
                    <Ionicons name="add" size={30} color="white" />
                    <Text style={styles.fabText}>Add Exercise</Text>
                </TouchableOpacity>
            </Link>

            <ExerciseInfoModal
                exercise={selectedExercise}
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 60 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    label: { fontSize: 12, color: '#888', marginBottom: 4, textTransform: 'uppercase' },
    nameInput: { fontSize: 24, fontWeight: 'bold', color: '#333', borderBottomWidth: 1, borderBottomColor: '#ddd', minWidth: 200, paddingBottom: 5 },
    doneButton: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    doneText: { color: 'white', fontWeight: 'bold' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
    exerciseCard: {
        backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 10,
        shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2
    },
    exerciseHeader: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10
    },
    setsContainer: {
        marginBottom: 10
    },
    setRowHeader: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 5, paddingHorizontal: 5
    },
    setRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 8
    },
    colSet: { width: 40, fontSize: 12, color: '#888', textAlign: 'center' },
    colInput: { flex: 1, fontSize: 12, color: '#888', textAlign: 'center' },

    setBadge: {
        width: 30, height: 30, borderRadius: 15, backgroundColor: '#f0f0f0',
        justifyContent: 'center', alignItems: 'center', marginRight: 10
    },
    setBadgeText: { fontSize: 14, fontWeight: '600', color: '#555' },

    input: {
        flex: 1, backgroundColor: '#f8f9fa', borderRadius: 8, padding: 8,
        textAlign: 'center', fontSize: 16, fontWeight: '600', color: '#333',
        borderWidth: 1, borderColor: '#eee', marginRight: 10
    },

    addSetButton: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
        paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0', marginTop: 5
    },
    addSetText: { color: '#007AFF', fontWeight: '600', marginLeft: 5 },
    exerciseName: { fontSize: 16, fontWeight: '600' },
    exerciseSub: { fontSize: 12, color: '#666', marginTop: 2, textTransform: 'capitalize' },
    fab: {
        position: 'absolute', bottom: 30, right: 20,
        backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, elevation: 5
    },
    fabText: { color: 'white', fontWeight: 'bold', marginLeft: 5 }
});
