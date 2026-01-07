import { useEditTemplateViewModel } from '@/src/viewmodels/useEditTemplateViewModel';
import { useWorkout } from '@/src/context/WorkoutContext'; 
import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useState, useEffect } from 'react';

export default function EditTemplateScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    
    // Hämta data och funktioner
    const { template, removeExercise } = useEditTemplateViewModel(id as string);
    const { updateTemplate } = useWorkout(); 

    const [name, setName] = useState('');

    // När mallen laddas, fyll i namnet i textrutan
    useEffect(() => {
        if (template) {
            setName(template.name);
        }
    }, [template]);

    if (!template) {
        return <View style={styles.center}><Text>Template not found</Text></View>;
    }

    // Spara namnet när användaren slutar skriva (klickar utanför eller trycker klar)
    const handleNameChange = () => {
        if (name && name !== template.name) {
            console.log("Saving new name:", name);
            updateTemplate(id as string, { name: name });
        }
    };

    // Ta bort övning direkt (Skippar Alert för att garantera funktion först)
    const handleDeleteExercise = (exerciseId: string) => {
        console.log("Deleting exercise:", exerciseId);
        removeExercise(exerciseId);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.label}>Template Name</Text>
                    <TextInput
                        style={styles.nameInput}
                        value={name}
                        onChangeText={setName}
                        onBlur={handleNameChange} // Sparar vid fokusförlust
                        onSubmitEditing={handleNameChange} // Sparar vid "Enter"
                        placeholder="Name your workout"
                    />
                </View>
                
                <TouchableOpacity onPress={() => router.back()} style={styles.doneButton}>
                    <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={template.exercises}
                keyExtractor={(item) => String(item.id)} // Säkerställer sträng-ID
                contentContainerStyle={{ paddingBottom: 100 }}
                ListEmptyComponent={<Text style={styles.emptyText}>No exercises yet. Click Add below!</Text>}
                renderItem={({ item }) => (
                    <View style={styles.exerciseCard}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.exerciseName}>{item.name}</Text>
                            <Text style={styles.exerciseMeta}>{item.sets} sets x {item.reps} reps</Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteExercise(String(item.id))} style={{padding: 10}}>
                            <Ionicons name="trash-outline" size={24} color="#FF3B30" />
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
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 60 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    label: { fontSize: 12, color: '#888', marginBottom: 4, textTransform: 'uppercase' },
    nameInput: { fontSize: 24, fontWeight: 'bold', color: '#333', borderBottomWidth: 1, borderBottomColor: '#ddd', minWidth: 200, paddingBottom: 5 },
    doneButton: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    doneText: { color: 'white', fontWeight: 'bold' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
    exerciseCard: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 10,
        shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2
    },
    exerciseName: { fontSize: 16, fontWeight: '600' },
    exerciseMeta: { color: '#666', marginTop: 4 },
    fab: {
        position: 'absolute', bottom: 30, right: 20,
        backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, elevation: 5
    },
    fabText: { color: 'white', fontWeight: 'bold', marginLeft: 5 }
});
