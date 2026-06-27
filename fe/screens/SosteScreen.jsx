import React, { useState, useEffect, useCallback } from 'react';
import {
    StyleSheet, View, Text, FlatList, ActivityIndicator,
    TouchableOpacity, RefreshControl, Linking, Alert, Platform, Modal, TextInput, ScrollView, KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Location from 'expo-location';

export default function SosteScreen() {
    const [sosteList, setSosteList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisibile, setModalVisibile] = useState(false);

    const [sostaDaModificare, setSostaDaModificare] = useState(null);

    const [camperId, setCamperId] = useState('');
    const [nomeLuogo, setNomeLuogo] = useState('');
    const [latitudine, setLatitudine] = useState('');
    const [longitudine, setLongitudine] = useState('');
    const [tipoSosta, setTipoSosta] = useState('');
    const [note, setNote] = useState('');
    const [voto, setVoto] = useState('');
    const [haCorrente, setHaCorrente] = useState(0);
    const [haScarico, setHaScarico] = useState(0);

    const [dataArrivo, setDataArrivo] = useState('');
    const [dateValueArrivo, setDateValueArrivo] = useState(new Date());
    const [showDatePickerArrivo, setShowDatePickerArrivo] = useState(false);

    const [dataPartenza, setDataPartenza] = useState('');
    const [dateValuePartenza, setDateValuePartenza] = useState(new Date());
    const [showDatePickerPartenza, setShowDatePickerPartenza] = useState(false);

    const [gpsLoading, setGpsLoading] = useState(false);

    // Lista camper disponibili per il picker
    const [camperList, setCamperList] = useState([]);
    const [camperSelezionato, setCamperSelezionato] = useState(null); // oggetto intero {id, marca, modello}

    const rubaPosizioneGPS = async () => {
        setGpsLoading(true);

        // Chiediamo il permesso al telefono (Apparirà il classico popup iOS/Android)
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permesso negato", "Senza il permesso GPS non posso memorizzare le coordinate satellitari!");
            setGpsLoading(false);
            return;
        }

        // Il telefono legge il satellite
        let location = await Location.getCurrentPositionAsync({});

        // Schiaffiamo i numeri invisibili nello stato!
        setLatitudine(location.coords.latitude.toString());
        setLongitudine(location.coords.longitude.toString());

        setGpsLoading(false);
    };

    const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://172.20.10.3:5000/api";

    const fetchCamper = async () => {
        try {
            const res = await fetch(`${apiUrl}/camper`);
            const data = await res.json();
            setCamperList(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error('Errore caricamento camper:', e);
        }
    };

    const fetchSoste = async () => {
        try {
            const response = await fetch(`${apiUrl}/soste`);
            const data = await response.json();
            setSosteList(data);
        } catch (error) {
            console.error("❌ Errore fetch:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSoste();
        fetchCamper();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchSoste();
    }, []);

    const onChangeDateArrivo = (event, selectedDate) => {
        const currentDate = selectedDate || dateValueArrivo;
        setShowDatePickerArrivo(Platform.OS === 'ios');
        setDateValueArrivo(currentDate);
        const yyyy = currentDate.getFullYear();
        const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
        const dd = String(currentDate.getDate()).padStart(2, '0');
        setDataArrivo(`${yyyy}-${mm}-${dd}`);
    };

    const onChangeDatePartenza = (event, selectedDate) => {
        const currentDate = selectedDate || dateValuePartenza;
        setShowDatePickerPartenza(Platform.OS === 'ios');
        setDateValuePartenza(currentDate);
        const yyyy = currentDate.getFullYear();
        const mm = String(currentDate.getMonth() + 1).padStart(2, '0');
        const dd = String(currentDate.getDate()).padStart(2, '0');
        setDataPartenza(`${yyyy}-${mm}-${dd}`);
    };

    const chiudiEResettaModal = () => {
        setModalVisibile(false);
        setSostaDaModificare(null);
        setCamperSelezionato(null);
        setCamperId(''); setNomeLuogo(''); setLatitudine(''); setLongitudine('');
        setTipoSosta(''); setNote(''); setVoto('');
        setHaCorrente(0); setHaScarico(0);
        setDateValueArrivo(new Date()); setDataArrivo('');
        setDateValuePartenza(new Date()); setDataPartenza('');
    };

    const apriModifica = (item) => {
        setSostaDaModificare(item);
        // Preseleziona il camper se presente
        if (item.camper_id) {
            const found = camperList.find(c => c.id === item.camper_id);
            setCamperSelezionato(found || { id: item.camper_id, marca: item.marca || '', modello: item.modello || '' });
            setCamperId(item.camper_id.toString());
        } else {
            setCamperSelezionato(null);
            setCamperId('');
        }
        setNomeLuogo(item.nome_luogo || '');
        setLatitudine(item.latitudine ? item.latitudine.toString() : '');
        setLongitudine(item.longitudine ? item.longitudine.toString() : '');
        setTipoSosta(item.tipo_sosta || '');
        setNote(item.note || '');
        setVoto(item.voto ? item.voto.toString() : '');
        setHaCorrente(item.ha_corrente || 0);
        setHaScarico(item.ha_scarico || 0);

        const arrivoPulito = item.data_arrivo ? item.data_arrivo.split('T')[0] : '';
        setDataArrivo(arrivoPulito);
        if (item.data_arrivo) setDateValueArrivo(new Date(item.data_arrivo));

        const partenzaPulita = item.data_partenza ? item.data_partenza.split('T')[0] : '';
        setDataPartenza(partenzaPulita);
        if (item.data_partenza) setDateValuePartenza(new Date(item.data_partenza));

        setModalVisibile(true);
    };

    const salvaSosta = async () => {
        // Solo nome luogo e data sono davvero obbligatori
        if (!nomeLuogo.trim()) {
            Alert.alert("Campo mancante", "Inserisci il nome del luogo o campeggio.");
            return;
        }
        if (!dataArrivo) {
            Alert.alert("Campo mancante", "Seleziona la data di arrivo.");
            return;
        }

        const payload = {
            camper_id: camperSelezionato ? camperSelezionato.id : null,
            nome_luogo: nomeLuogo.trim(),
            latitudine: latitudine ? parseFloat(latitudine) : null,
            longitudine: longitudine ? parseFloat(longitudine) : null,
            tipo_sosta: tipoSosta || null,
            ha_corrente: haCorrente,
            ha_scarico: haScarico,
            voto: voto ? parseInt(voto) : null,
            note: note || null,
            data_arrivo: dataArrivo,
            data_partenza: dataPartenza || null
        };

        const isModifica = Boolean(sostaDaModificare);
        const url = isModifica ? `${apiUrl}/soste/${sostaDaModificare.id}` : `${apiUrl}/soste`;
        const metodoHttp = isModifica ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: metodoHttp,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                Alert.alert("Successo!", isModifica ? "Sosta aggiornata!" : "Nuova tappa registrata!");
                chiudiEResettaModal();
                fetchSoste();
            } else {
                Alert.alert("Errore", "Operazione rifiutata dal server.");
            }
        } catch (error) {
            Alert.alert("Errore", "Server irraggiungibile.");
        }
    };

    const eliminaSosta = (id) => {
        Alert.alert("Conferma Eliminazione", "Vuoi cancellare definitivamente questa tappa?", [
            { text: "Annulla", style: "cancel" },
            {
                text: "Elimina", style: "destructive",
                onPress: async () => {
                    await fetch(`${apiUrl}/soste/${id}`, { method: 'DELETE' });
                    fetchSoste();
                }
            }
        ]);
    };

    // MOTORE MAPPE
    const avviaNavigatore = (nomeLuogo, lat, long) => {
        let url = '';
        if (lat && long) {
            const q = encodeURIComponent(nomeLuogo);
            url = Platform.select({
                ios: `maps:0,0?q=${q}@${lat},${long}`,
                android: `geo:0,0?q=${lat},${long}(${q})`
            });
        } else {
            url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nomeLuogo)}`;
        }
        Linking.openURL(url).catch(() => Alert.alert("Errore", "Mappe non disponibili."));
    };

    const renderSostaCard = ({ item }) => {
        if (!item) return null;
        const dataArr = item.data_arrivo ? item.data_arrivo.split('T')[0].split('-').reverse().join('/') : "";
        const dataPar = item.data_partenza ? item.data_partenza.split('T')[0].split('-').reverse().join('/') : "";
        const textData = dataPar ? `${dataArr} - ${dataPar}` : dataArr;

        return (
            <View style={styles.card}>
                {/* PARTE ALTA: INFO E BADGE */}
                <View style={styles.cardTop}>
                    <Text style={styles.luogoTitle}>{item.nome_luogo}</Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 5 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Ionicons name="calendar-outline" size={14} color="#666" />
                            <Text style={styles.subText}>{textData}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Ionicons name="bus-outline" size={14} color="#e49c01ff" />
                            <Text style={[styles.subText, { color: '#e49c01ff', fontWeight: 'bold' }]}>{item.marca} {item.modello}</Text>
                        </View>
                    </View>

                    {item.tipo_sosta ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}>
                            <Ionicons name="pricetag-outline" size={14} color="#fd8700ff" />
                            <Text style={styles.tipoSosta}>{item.tipo_sosta}</Text>
                        </View>
                    ) : null}

                    {item.note ? <Text style={styles.noteBox}>"{item.note}"</Text> : null}

                    <View style={styles.badgeRow}>
                        {item.ha_corrente === 1 && (
                            <View style={[styles.badge, styles.bCorrente]}>
                                <Ionicons name="flash-outline" size={11} color="#856404" />
                                <Text style={styles.badgeTextCorrente}>Corrente</Text>
                            </View>
                        )}
                        {item.ha_scarico === 1 && (
                            <View style={[styles.badge, styles.bScarico]}>
                                <Ionicons name="water-outline" size={11} color="#383d41" />
                                <Text style={styles.badgeTextScarico}>Scarico</Text>
                            </View>
                        )}
                        {item.voto && (
                            <View style={[styles.badge, styles.bVoto]}>
                                <Ionicons name="star" size={11} color="#155724" />
                                <Text style={styles.badgeTextVoto}>{item.voto}/5</Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.divider} />

                {/* PARTE BASSA: BARRA DEGLI STRUMENTI (NAVIGA - MODIFICA - ELIMINA) */}
                <View style={styles.cardBottom}>
                    <TouchableOpacity
                        style={styles.btnNaviga}
                        onPress={() => avviaNavigatore(item.nome_luogo, item.latitudine, item.longitudine)}
                    >
                        <Ionicons name="navigate" size={18} color="#34c759" />
                        <Text style={styles.textNaviga}>NAVIGA</Text>
                    </TouchableOpacity>

                    <View style={styles.actionIcons}>
                        <TouchableOpacity onPress={() => apriModifica(item)} style={styles.iconHit}>
                            <Ionicons name="create-outline" size={24} color="#007AFF" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => eliminaSosta(item.id)} style={styles.iconHit}>
                            <Ionicons name="trash-outline" size={24} color="#ff3b30" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Ionicons name="trail-sign-outline" size={28} color="#111" />
                <Text style={styles.headerTitle}>Diario di Bordo</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#fd8700ff" style={{ marginTop: 60 }} />
            ) : (
                <FlatList
                    data={sosteList}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderSostaCard}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#fd8700ff']} />}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />
            )}

            <TouchableOpacity style={styles.fab} onPress={() => setModalVisibile(true)}>
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>

            {/* MODALE CON FORM SCROLLABILE */}
            <Modal visible={modalVisibile} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView 
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
                        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
                        style={{ width: '100%' }}
                    >
                        <View style={styles.modalBox}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 15 }}>
                                <Ionicons name={sostaDaModificare ? "create-outline" : "location-outline"} size={22} color="#111" />
                                <Text style={styles.modalTitolo}>
                                    {sostaDaModificare ? "Modifica Sosta" : "Nuova Sosta"}
                                </Text>
                            </View>

                            {/* FONDAMENTALE: ScrollView interna perché ci sono 10 campi */}
                            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>

                                {/* SELEZIONE CAMPER — PICKER VISIVO */}
                                <Text style={styles.label}>Seleziona il tuo Camper</Text>
                                {camperList.length === 0 ? (
                                    <View style={styles.camperPickerEmpty}>
                                        <Ionicons name="bus-outline" size={20} color="#aaa" />
                                        <Text style={{ color: '#aaa', marginLeft: 8 }}>Nessun camper in garage</Text>
                                    </View>
                                ) : (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                                        {/* Opzione "Nessuno" */}
                                        <TouchableOpacity
                                            style={[styles.camperCard, !camperSelezionato && styles.camperCardAttivo]}
                                            onPress={() => setCamperSelezionato(null)}
                                        >
                                            <Ionicons name="close-circle-outline" size={20} color={!camperSelezionato ? '#fff' : '#999'} />
                                            <Text style={[styles.camperCardTesto, !camperSelezionato && { color: '#fff' }]}>Nessuno</Text>
                                        </TouchableOpacity>
                                        {camperList.map(c => (
                                            <TouchableOpacity
                                                key={c.id}
                                                style={[styles.camperCard, camperSelezionato?.id === c.id && styles.camperCardAttivo]}
                                                onPress={() => setCamperSelezionato(c)}
                                            >
                                                <Ionicons name="bus" size={20} color={camperSelezionato?.id === c.id ? '#fff' : '#fd8700ff'} />
                                                <Text style={[styles.camperCardMarca, camperSelezionato?.id === c.id && { color: '#fff' }]}>{c.marca}</Text>
                                                <Text style={[styles.camperCardModello, camperSelezionato?.id === c.id && { color: 'rgba(255,255,255,0.8)' }]}>{c.modello}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                )}

                                <Text style={styles.label}>Luogo / Campeggio *</Text>
                                <TextInput style={styles.input} placeholder="es. Area Camper Colosseo" value={nomeLuogo} onChangeText={setNomeLuogo} />

                                <Text style={styles.label}>Coordinate Satellitari GPS</Text>
                                <TouchableOpacity
                                    style={[styles.btnGps, latitudine && styles.btnGpsVerde]}
                                    onPress={rubaPosizioneGPS}
                                >
                                    {gpsLoading ? (
                                        <ActivityIndicator color={latitudine ? "#fff" : "#fd8700ff"} />
                                    ) : (
                                        <Text style={[styles.textGps, latitudine && { color: '#fff' }]}>
                                            {latitudine ? "✅ Posizione GPS agganciata!" : "📍 Rileva la mia posizione GPS"}
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                <Text style={styles.label}>Tipologia</Text>
                                <TextInput style={styles.input} placeholder="es. Campeggio, Sosta Libera, Rimessaggio" value={tipoSosta} onChangeText={setTipoSosta} />

                                <TouchableOpacity style={styles.btnData} onPress={() => setShowDatePickerArrivo(true)}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                        <Ionicons name="calendar-outline" size={18} color="#fd8700ff" />
                                        <Text style={styles.textBtnData}>
                                            {dataArrivo ? `Arrivo: ${dataArrivo.split('-').reverse().join('/')}` : "Seleziona Data Arrivo *"}
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                {showDatePickerArrivo && (
                                    <DateTimePicker
                                        value={dateValueArrivo}
                                        mode="date"
                                        display="default"
                                        onChange={onChangeDateArrivo}
                                    />
                                )}

                                <TouchableOpacity style={styles.btnData} onPress={() => setShowDatePickerPartenza(true)}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                        <Ionicons name="calendar-outline" size={18} color="#fd8700ff" />
                                        <Text style={styles.textBtnData}>
                                            {dataPartenza ? `Partenza: ${dataPartenza.split('-').reverse().join('/')}` : "Seleziona Data Partenza"}
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                {showDatePickerPartenza && (
                                    <DateTimePicker
                                        value={dateValuePartenza}
                                        mode="date"
                                        display="default"
                                        onChange={onChangeDatePartenza}
                                    />
                                )}

                                <View style={styles.rowServizi}>
                                    <TouchableOpacity style={[styles.btnS, haCorrente === 1 && styles.btnSActive]} onPress={() => setHaCorrente(haCorrente === 1 ? 0 : 1)}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="flash-outline" size={16} color={haCorrente === 1 ? '#fff' : '#333'} />
                                            <Text style={[styles.textS, haCorrente === 1 && styles.textSActive]}>Corrente</Text>
                                        </View>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.btnS, haScarico === 1 && styles.btnSActive]} onPress={() => setHaScarico(haScarico === 1 ? 0 : 1)}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="water-outline" size={16} color={haScarico === 1 ? '#fff' : '#333'} />
                                            <Text style={[styles.textS, haScarico === 1 && styles.textSActive]}>Scarico</Text>
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <Text style={styles.label}>Valutazione posto</Text>
                                <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8, alignItems: 'center' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <TouchableOpacity key={star} onPress={() => setVoto(star)}>
                                            <Ionicons
                                                name={parseInt(voto) >= star ? "star" : "star-outline"}
                                                size={32}
                                                color={parseInt(voto) >= star ? "#f4a800" : "#d1d1d6"}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                    {voto ? (
                                        <TouchableOpacity onPress={() => setVoto('')} style={{ marginLeft: 10 }}>
                                            <Ionicons name="close-circle" size={24} color="#aaa" />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>

                                <Text style={styles.label}>Diario / Note personali</Text>
                                <TextInput style={[styles.input, { height: 70 }]} placeholder="Scrivi i tuoi ricordi qui..." value={note} onChangeText={setNote} multiline />

                                <View style={styles.modalBottoni}>
                                    <TouchableOpacity onPress={chiudiEResettaModal}>
                                        <Text style={styles.btnAnnulla}>Annulla</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.btnSalva} onPress={salvaSosta}>
                                        <Text style={styles.textSalva}>{sostaDaModificare ? "Aggiorna DB" : "Registra Sosta"}</Text>
                                    </TouchableOpacity>
                                </View>

                            </ScrollView>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f4f6f8", paddingHorizontal: 16, paddingTop: 30 },
    headerTitle: { fontSize: 26, fontWeight: '900', color: '#111' },
    card: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 16, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, overflow: 'hidden' },
    cardTop: { padding: 16 },
    luogoTitle: { fontSize: 19, fontWeight: 'bold', color: '#1c1c1e' },
    subText: { fontSize: 13, color: '#666', marginTop: 0 },
    tipoSosta: { fontSize: 13, color: '#fd8700ff', fontWeight: '700' },
    camperText: { fontSize: 13, color: '#e49c01ff', fontWeight: '700', marginTop: 6 },
    noteBox: { fontSize: 13, color: '#444', fontStyle: 'italic', marginTop: 8, backgroundColor: '#f8f9fa', padding: 8, borderRadius: 8 },
    badgeRow: { flexDirection: 'row', gap: 6, marginTop: 12, flexWrap: 'wrap' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 },
    bCorrente: { backgroundColor: '#fff3cd' },
    badgeTextCorrente: { fontSize: 11, fontWeight: 'bold', color: '#856404' },
    bScarico: { backgroundColor: '#e2e3e5' },
    badgeTextScarico: { fontSize: 11, fontWeight: 'bold', color: '#383d41' },
    bVoto: { backgroundColor: '#d4edda' },
    badgeTextVoto: { fontSize: 11, fontWeight: 'bold', color: '#155724' },
    divider: { height: 1, backgroundColor: '#f0f0f0' },
    cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fafbfc' },
    btnNaviga: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    textNaviga: { fontSize: 13, fontWeight: '900', color: '#34c759', letterSpacing: 0.5 },
    actionIcons: { flexDirection: 'row', gap: 18 },
    iconHit: { padding: 4 },
    fab: { position: 'absolute', right: 20, bottom: 30, backgroundColor: '#fd8700ff', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 6 },
    fabIcon: { fontSize: 32, color: '#fff', fontWeight: 'bold', marginTop: -3 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#fff', maxHeight: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 },
    modalTitolo: { fontSize: 22, fontWeight: '900', color: '#111', textAlign: 'center' },
    label: { fontSize: 12, fontWeight: '700', color: '#666', marginBottom: 4, marginTop: 8 },
    input: { borderWidth: 1, borderColor: '#e5e5ea', borderRadius: 10, padding: 12, fontSize: 16, backgroundColor: '#f9f9fb', color: '#111' },
    rowGps: { flexDirection: 'row', gap: 10 },
    btnData: { borderWidth: 1, borderColor: '#fd8700ff', borderRadius: 10, padding: 14, alignItems: 'center', marginVertical: 12, backgroundColor: '#fff0dcff' },
    textBtnData: { color: '#fd8700ff', fontWeight: 'bold', fontSize: 15 },
    rowServizi: { flexDirection: 'row', gap: 10, marginVertical: 10 },
    btnS: { flex: 1, borderWidth: 1, borderColor: '#d1d1d6', padding: 12, borderRadius: 10, alignItems: 'center' },
    btnSActive: { backgroundColor: '#fd8700ff', borderColor: '#fd8700ff' },
    textS: { fontWeight: '600', color: '#333' },
    textSActive: { color: '#fff', fontWeight: 'bold' },
    modalBottoni: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 20 },
    btnAnnulla: { color: '#ff3b30', fontWeight: 'bold', fontSize: 16, padding: 10 },
    btnSalva: { backgroundColor: '#fd8700ff', paddingHorizontal: 26, paddingVertical: 14, borderRadius: 12 },
    textSalva: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    btnGps: { borderWidth: 1, borderColor: '#fd8700ff', borderRadius: 10, padding: 14, alignItems: 'center', marginVertical: 6, backgroundColor: '#fff0dcff' },
    btnGpsVerde: { backgroundColor: '#34c759', borderColor: '#34c759' },
    textGps: { color: '#fd8700ff', fontWeight: 'bold', fontSize: 15 },

    /* CAMPER PICKER */
    camperPickerEmpty: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#f9f9fb', borderRadius: 10, marginBottom: 4 },
    camperCard: {
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1.5, borderColor: '#e5e5ea', borderRadius: 14,
        paddingHorizontal: 16, paddingVertical: 12, marginRight: 10,
        backgroundColor: '#f9f9fb', minWidth: 90
    },
    camperCardAttivo: { backgroundColor: '#fd8700ff', borderColor: '#fd8700ff' },
    camperCardMarca: { fontSize: 13, fontWeight: '800', color: '#1c1c1e', marginTop: 4 },
    camperCardModello: { fontSize: 11, color: '#666', marginTop: 2 },
    camperCardTesto: { fontSize: 13, fontWeight: '600', color: '#999', marginTop: 4 }
});