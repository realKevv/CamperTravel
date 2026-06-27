import React, { useEffect, useState } from 'react'
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, Image, ScrollView, RefreshControl } from 'react-native'

export default function HomeScreen({ navigation }) {

    const [stats, setStats] = useState({ camper: 0, soste: 0, spese: 0, scadenza: null });
    const [loading, setLoading] = useState(true);


    const [refreshing, setRefreshing] = useState(false);
    const api = process.env.EXPO_PUBLIC_API_URL || "http://172.20.10.3:5000/api";



    const fetchAllStats = async () => {
        try {
            const response = await fetch(`${api}/stats`);
            const data = await response.json();
            setStats({
                camper: data.camper,
                soste: data.soste,
                spese: data.spese,
                scadenza: data.scadenza
            });
        } catch (err) {
            console.log("Errore di caricamento stats:", err)
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAllStats();
    }, []);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        fetchAllStats();
    }, []);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Buongiorno!";
        if (hour < 18) return "Buon pomeriggio!";
        return "Buonasera!";
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#007AFF']} />
            }
        >
            <View style={styles.heroContainer}>
                <Image
                    source={require('../assets/img/foto1.jpg')}
                    style={styles.heroImage}
                />
                <View style={styles.heroOverlay}>
                    <Text style={styles.title2}>{getGreeting()}</Text>
                </View>
            </View>

            <View style={styles.content}>
                <Text style={styles.title}>Camper Travel TEST</Text>
                <Text style={styles.subtitle}>Tutti i tuoi dati: </Text>

                <View style={styles.statsContainer}>

                    <View style={styles.statCard}>
                        {loading ? <ActivityIndicator size="small" color="#fd8700ff" /> : <Text style={styles.statNum}>{stats.camper}</Text>}
                        <Text style={styles.statLabel}>Camper</Text>
                    </View>

                    <View style={styles.statCard}>
                        {loading ? <ActivityIndicator size="small" color="#fd8700ff" /> : <Text style={styles.statNum}>{stats.soste}</Text>}
                        <Text style={styles.statLabel}>Viaggi</Text>
                    </View>

                    <View style={styles.statCard}>
                        {loading ? <ActivityIndicator size="small" color="#fd8700ff" /> : <Text style={styles.statNum}>{stats.spese}</Text>}
                        <Text style={styles.statLabel}>Spese</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>🗓️ Scadenze & Promemoria</Text>
                    {stats.scadenza ? (
                        <View style={styles.alertCard}>
                            <Text style={styles.alertIcon}>⚠️</Text>
                            <View style={styles.alertTextGroup}>
                                <Text style={styles.alertTitle}>Assicurazione {stats.scadenza.marca} {stats.scadenza.modello}</Text>
                                <Text style={styles.alertSub}>Scade tra {stats.scadenza.giorni_mancanti} giorni</Text>
                            </View>
                        </View>
                    ) : (
                        <View style={[styles.alertCard, { borderColor: '#c8e6c9', backgroundColor: '#e8f5e9' }]}>
                            <Text style={styles.alertIcon}>✅</Text>
                            <View style={styles.alertTextGroup}>
                                <Text style={[styles.alertTitle, { color: '#2e7d32' }]}>Nessuna Scadenza</Text>
                                <Text style={[styles.alertSub, { color: '#4caf50' }]}>Tutti i tuoi mezzi sono in regola!</Text>
                            </View>
                        </View>
                    )}
                </View>

                <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('I Miei Camper')}>
                    <Text style={styles.buttonText}>Apri il Garage</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </View>
        </ScrollView >
    );
}


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8f9fa" },
    heroContainer: { position: 'relative', width: '100%', height: 260 },
    heroImage: { width: '100%', height: '100%', borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.35)',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10
    },
    content: { flex: 1, alignItems: 'center', padding: 25, marginTop: -20 },
    title: { fontSize: 28, fontWeight: '900', color: '#fd8700ff', marginBottom: 10 },
    title2: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
        marginBottom: 190
    },
    subtitle: { fontSize: 14, color: '#666', marginBottom: 30 },
    statsContainer: { flexDirection: 'row', gap: 15, marginBottom: 40, width: '100%', justifyContent: 'center' },
    statCard: {
        backgroundColor: '#fff0dcff', padding: 15, borderRadius: 16, alignItems: 'center', flex: 1,
        elevation: 5
    },
    statNum: { fontSize: 26, fontWeight: 'bold', color: '#e49c01ff' },
    statLabel: { fontSize: 13, color: '#777', marginTop: 4, fontWeight: '500' },
    button: { backgroundColor: '#fd8700ff', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 12, elevation: 3 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

    //sezioni
    section: { width: '100%', marginBottom: 22 },
    sectionHeader: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10, marginLeft: 4 },

    // Alert 
    alertCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fffbf0', borderWidth: 1, borderColor: '#ffe0b2', padding: 15, borderRadius: 14 },
    alertIcon: { fontSize: 26, marginRight: 12 },
    alertTextGroup: { flex: 1 },
    alertTitle: { fontSize: 14, fontWeight: 'bold', color: '#b78103' },
    alertSub: { fontSize: 12, color: '#8d6e63', marginTop: 2 },

    button: { backgroundColor: '#111', paddingVertical: 16, width: '100%', alignItems: 'center', borderRadius: 14, marginTop: 10 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5 }
});