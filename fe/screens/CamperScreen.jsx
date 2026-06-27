import React, { useState, useEffect } from 'react';
import {
    StyleSheet, View, Text, FlatList, ActivityIndicator, TouchableOpacity,
    Modal, TextInput, Alert, RefreshControl, Platform, KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function CamperScreen() {
    const [camperList, setCamperList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisibile, setModalVisibile] = useState(false);
    const [camperDaModificare, setCamperDaModificare] = useState(null);

    const [marca, setMarca] = useState('');
    const [modello, setModello] = useState('');
    const [targa, setTarga] = useState('');
    const [assicurazione, setAssicurazione] = useState('');
    const [dateValue, setDateValue] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://172.20.10.3:5000/api';

    const fetchCamper = async () => {
        try {
            const response = await fetch(`${apiUrl}/camper`);
            const data = await response.json();
            setCamperList(data);
        } catch (err) {
            console.log('Errore di caricamento camper:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchCamper(); }, []);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        fetchCamper();
    }, []);

    const onChangeDate = (event, selectedDate) => {
        const currentDate = selectedDate || dateValue;
        setShowDatePicker(Platform.OS === 'ios');
        setDateValue(currentDate);
        const yyyy = currentDate.getFullYear();
        const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
        const dd = String(currentDate.getDate()).padStart(2, '0');
        setAssicurazione(`${yyyy}-${mm}-${dd}`);
    };

    const chiudiEResettaModal = () => {
        setModalVisibile(false);
        setCamperDaModificare(null);
        setMarca('');
        setModello('');
        setTarga('');
        setAssicurazione('');
        setDateValue(new Date());
        setShowDatePicker(false);
    };

    const salvaVeicolo = async () => {
        if (!marca || !modello || !targa) {
            Alert.alert('Errore', 'Marca, Modello e Targa sono obbligatori!');
            return;
        }
        const bodyData = {
            marca,
            modello,
            targa,
            anno_immatricolazione: null,
            km_attuali: 0,
            scadenza_assicurazione: assicurazione || null
        };
        try {
            let response;
            if (camperDaModificare) {
                response = await fetch(`${apiUrl}/camper/${camperDaModificare.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bodyData)
                });
            } else {
                response = await fetch(`${apiUrl}/camper`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bodyData)
                });
            }
            if (response.ok) {
                Alert.alert('Successo!', camperDaModificare ? 'Veicolo modificato.' : 'Veicolo aggiunto.');
                chiudiEResettaModal();
                fetchCamper();
            } else {
                Alert.alert('Errore Server', 'Impossibile salvare il veicolo.');
            }
        } catch (error) {
            console.error('Errore salvataggio:', error);
        }
    };

    const eliminaCamper = async (id) => {
        Alert.alert('Attenzione', 'Vuoi davvero eliminare questo camper?', [
            { text: 'Annulla' },
            {
                text: 'Elimina', onPress: async () => {
                    await fetch(`${apiUrl}/camper/${id}`, { method: 'DELETE' });
                    fetchCamper();
                }
            }
        ]);
    };

    const formattaData = (dataStr) => {
        if (!dataStr) return 'Non impostata';
        const dataSoloGiorno = dataStr.split('T')[0];
        const parti = dataSoloGiorno.split('-');
        if (parti.length !== 3) return dataStr;
        const [anno, mese, giorno] = parti;
        return `${giorno}/${mese}/${anno}`;
    };

    const apriModifica = (camper) => {
        setCamperDaModificare(camper);
        setMarca(camper.marca);
        setModello(camper.modello);
        setTarga(camper.targa);
        const dataPulita = camper.scadenza_assicurazione ? camper.scadenza_assicurazione.split('T')[0] : '';
        setAssicurazione(dataPulita);
        if (camper.scadenza_assicurazione) {
            setDateValue(new Date(camper.scadenza_assicurazione));
        } else {
            setDateValue(new Date());
        }
        setModalVisibile(true);
    };

    const renderCamperCard = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.dettagliCamper}>
                <Text style={styles.cardTitolo}>{item.marca} {item.modello}</Text>
                <Text style={styles.cardTarga}>Targa: {item.targa}</Text>
                <Text style={styles.cardAssicurazione}>
                    Scadenza Ass.: {formattaData(item.scadenza_assicurazione)}
                </Text>
            </View>
            <View style={styles.boxAzioni}>
                <TouchableOpacity onPress={() => apriModifica(item)} style={{ padding: 5 }}>
                    <Ionicons name="create-outline" size={24} color="#007AFF" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => eliminaCamper(item.id)} style={{ padding: 5, marginLeft: 10 }}>
                    <Ionicons name="trash-outline" size={24} color="#ff3b30" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>Il mio Garage </Text>

            {loading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={camperList}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCamperCard}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#007AFF']} />
                    }
                />
            )}

            <TouchableOpacity style={styles.fab} onPress={() => setModalVisibile(true)}>
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>

            <Modal visible={modalVisibile} animationType="slide" transparent={true}>
                {/* Lo sfondo scuro resta sempre a schermo intero */}
                <View style={styles.modalOverlay}>
                    {/* La KeyboardAvoidingView gestisce solo il pannello bianco */}
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ width: '90%' }}
                    >
                        <View style={styles.modalBox}>
                            <Text style={styles.modalTitolo}>
                                {camperDaModificare ? 'Modifica Camper' : 'Aggiungi un Camper'}
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Marca (es. Fiat)"
                                value={marca}
                                onChangeText={setMarca}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Modello (es. Ducato)"
                                value={modello}
                                onChangeText={setModello}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Targa (es. AB123CD)"
                                value={targa}
                                onChangeText={setTarga}
                                autoCapitalize="characters"
                            />

                            <TouchableOpacity style={styles.dateInputButton} onPress={() => setShowDatePicker(true)}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <Ionicons name="calendar-outline" size={18} color="#007AFF" />
                                    <Text style={styles.dateInputText}>
                                        {assicurazione
                                            ? `Scadenza: ${assicurazione.split('-').reverse().join('/')}`
                                            : 'Seleziona Scadenza Assicurazione'}
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            {showDatePicker && (
                                <DateTimePicker
                                    value={dateValue}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                                    onChange={onChangeDate}
                                    style={Platform.OS === 'ios' ? { marginBottom: 10 } : {}}
                                />
                            )}

                            <View style={styles.modalBottoni}>
                                <TouchableOpacity onPress={chiudiEResettaModal}>
                                    <Text style={styles.bottoneAnnulla}>Annulla</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.bottoneSalva} onPress={salvaVeicolo}>
                                    <Text style={styles.testoBottone}>Salva Veicolo</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f6f8', paddingHorizontal: 20, paddingTop: 20 },
    headerTitle: { fontSize: 26, fontWeight: '900', color: '#111', marginBottom: 20 },

    card: {
        backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3
    },
    cardTitolo: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    cardTarga: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 4 },
    cardAssicurazione: { fontSize: 12, color: '#ff9500', marginTop: 8, fontWeight: 'bold' },
    dettagliCamper: { flex: 1 },
    boxAzioni: { flexDirection: 'row', justifyContent: 'flex-end', padding: 10 },

    fab: {
        position: 'absolute', right: 20, bottom: 30, backgroundColor: '#007AFF',
        width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center',
        elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
    },
    fabIcon: { fontSize: 30, color: '#fff', fontWeight: 'bold', marginTop: -3 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalBox: { backgroundColor: '#fff', padding: 25, borderRadius: 15, elevation: 10, width: '100%' },
    modalTitolo: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 15, backgroundColor: '#fafafa' },
    modalBottoni: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
    bottoneAnnulla: { color: '#ff3b30', fontWeight: 'bold', fontSize: 16, padding: 10 },
    bottoneSalva: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
    testoBottone: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    dateInputButton: {
        borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
        padding: 14, marginBottom: 20, backgroundColor: '#fdfdfd',
        justifyContent: 'center', alignItems: 'center'
    },
    dateInputText: { fontSize: 16, color: '#007AFF', fontWeight: '600' }
});