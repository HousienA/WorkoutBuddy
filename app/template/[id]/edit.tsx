import { useEditTemplateViewModel } from '@/src/viewmodels/useEditTemplateViewModel';
import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function EditTemplateScreen() {
    // Note: The file path is app/template/[id]/edit.tsx, so the param is 'id'
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { template, removeExercise, saveChanges } = useEditTemplateViewModel(id as string);

    if (!template) {
        return <View style={styles.center}><Text>Template not found</Text></View>;
    }

    const handleDeleteExercise = (exerciseId: string) => {
        Alert.alert(
            "Remove Exercise",
            "Are you sure you want to remove this exercise?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Remove", style: "destructive", onPress: () => removeExercise(exerciseId) }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Editing: {template.name}</Text>
                <TouchableOpacity onPress={saveChanges} style={styles.saveButton}>
                    <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={template.exercises}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item }) => (
                    <View style={styles.exerciseCard}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.exerciseName}>{item.name}</Text>
                            <Text style={styles.exerciseMeta}>{item.sets} sets x {item.reps} reps</Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteExercise(item.id)}>
                            <Ionicons name="trash-outline" size={24} color="red" />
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingTop: 20 },
    title: { fontSize: 22, fontWeight: 'bold' },
    saveButton: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    saveText: { color: 'white', fontWeight: 'bold' },
    exerciseCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2
    },
    exerciseName: { fontSize: 16, fontWeight: '600' },
    exerciseMeta: { color: '#666', marginTop: 4 },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        backgroundColor: '#007AFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 30,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5
    },
    fabText: { color: 'white', fontWeight: 'bold', marginLeft: 5 }
});
