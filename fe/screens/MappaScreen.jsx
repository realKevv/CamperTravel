import React, { useState, useRef, useCallback } from 'react';
import {
    StyleSheet, View, Text, ActivityIndicator,
    TouchableOpacity, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

export default function MappaScreen() {
    const [soste, setSoste] = useState([]);
    const [loading, setLoading] = useState(true);

    const mapRef = useRef(null);

    const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://172.20.10.3:5000/api';

    const fetchSoste = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${apiUrl}/soste`);
            const data = await res.json();

            // Filtriamo solo le soste con coordinate numeriche valide
            const conGPS = data.filter(
                s => s.latitudine !== null && s.longitudine !== null &&
                    !isNaN(parseFloat(s.latitudine)) && !isNaN(parseFloat(s.longitudine))
            );
            setSoste(conGPS);
        } catch (e) {
            Alert.alert('Errore', 'Impossibile caricare le soste dal server.');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchSoste();
        }, [])
    );

    const centraSuTuttiIPins = () => {
        if (!mapRef.current || soste.length === 0) return;

        if (soste.length === 1) {
            // Con un solo pin usare animateToRegion è più semplice
            mapRef.current.animateToRegion({
                latitude: parseFloat(soste[0].latitudine),
                longitude: parseFloat(soste[0].longitudine),
                latitudeDelta: 0.05,   // Zoom: più piccolo = più vicino
                longitudeDelta: 0.05,
            }, 600); // 600ms di animazione
            return;
        }

        // Con più pin, fitToCoordinates calcola lo zoom giusto automaticamente
        const coords = soste.map(s => ({
            latitude: parseFloat(s.latitudine),
            longitude: parseFloat(s.longitudine),
        }));

        mapRef.current.fitToCoordinates(coords, {
            edgePadding: { top: 80, right: 50, bottom: 50, left: 50 },
            animated: true,
        });
    };

    // === FORMATTA LA DATA ===
    const formattaData = (dateStr) => {
        if (!dateStr) return '';
        return dateStr.split('T')[0].split('-').reverse().join('/');
    };

    // === REGIONE INIZIALE ===
    // L'Italia al centro, con uno zoom che mostra il paese intero.
    // Se ci sono soste, la mappa partirà da questa posizione poi
    // l'utente può premere il bottone "Centra" per vedere tutti i pin.
    const regioneIniziale = {
        latitude: 41.9,     // Centro approssimativo dell'Italia
        longitude: 12.5,
        latitudeDelta: 8.0, // Zoom fuori per vedere tutto il paese
        longitudeDelta: 8.0,
    };

    // === RENDERING ===
    if (loading) {
        return (
            <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#fd8700ff" />
                <Text style={styles.loadingText}>Carico le soste sulla mappa...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* === LA MAPPA ===
                ref={mapRef}  →  ci permette di controllare la camera da codice
                provider={PROVIDER_GOOGLE}  →  usa Google Maps su Android.
                                               Su iOS viene usato Apple Maps di default
                                               (funziona anche senza provider specificato)
                initialRegion  →  dove parte la telecamera al primo render
                showsUserLocation  →  mostra il punto blu "tu sei qui"
                showsCompass  →  mostra la bussola in alto a destra
            */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={regioneIniziale}
                showsUserLocation={true}
                showsCompass={true}
                showsMyLocationButton={false}
            >
                {/* === I PIN SULLE SOSTE ===
                    Mappiamo ogni sosta con coordinate in un <Marker>.
                    <Callout> è il popup/fumetto che appare quando tocchi il pin.
                */}
                {soste.map((sosta) => (
                    <Marker
                        key={sosta.id}
                        coordinate={{
                            latitude: parseFloat(sosta.latitudine),
                            longitude: parseFloat(sosta.longitudine),
                        }}
                        // pinColor personalizzato: arancione per soste normali,
                        // verde se hanno sia corrente che scarico (sosta attrezzata)
                        pinColor={
                            sosta.ha_corrente === 1 && sosta.ha_scarico === 1
                                ? '#34c759'   // Verde: sosta attrezzata
                                : '#fd8700ff' // Arancione: sosta normale
                        }
                    >
                        {/* CALLOUT: il fumetto che appare toccando il pin */}
                        <Callout tooltip={false}>
                            <View style={styles.callout}>
                                <Text style={styles.calloutTitolo}>{sosta.nome_luogo}</Text>
                                <Text style={styles.calloutData}>{formattaData(sosta.data_sosta)}</Text>

                                {/* Mostra marca e modello del camper se disponibili */}
                                {sosta.marca ? (
                                    <Text style={styles.calloutCamper}>
                                        {sosta.marca} {sosta.modello}
                                    </Text>
                                ) : null}

                                {/* Badge servizi */}
                                <View style={styles.calloutBadges}>
                                    {sosta.ha_corrente === 1 && (
                                        <Text style={styles.badgeCorrente}>⚡ Corrente</Text>
                                    )}
                                    {sosta.ha_scarico === 1 && (
                                        <Text style={styles.badgeScarico}>💧 Scarico</Text>
                                    )}
                                </View>

                                {/* Voto se presente */}
                                {sosta.voto ? (
                                    <Text style={styles.calloutVoto}>
                                        {'★'.repeat(sosta.voto)}{'☆'.repeat(5 - sosta.voto)}
                                    </Text>
                                ) : null}
                            </View>
                        </Callout>
                    </Marker>
                ))}
            </MapView>

            {/* === OVERLAY IN ALTO: CONTATORE SOSTE ===
                Un banner trasparente che mostra quante soste sono visibili
                e ricorda all'utente che i pin grigi non hanno GPS.
            */}
            <View style={styles.topBanner}>
                <Ionicons name="map" size={18} color="#fff" />
                <Text style={styles.topBannerText}>
                    {soste.length} {soste.length === 1 ? 'sosta' : 'soste'} con GPS
                </Text>
            </View>

            {/* === BOTTONE CENTRA === */}
            {soste.length > 0 && (
                <TouchableOpacity style={styles.btnCentra} onPress={centraSuTuttiIPins}>
                    <Ionicons name="contract-outline" size={24} color="#fff" />
                </TouchableOpacity>
            )}

            {/* === BOTTONE REFRESH MANUALE === */}
            <TouchableOpacity style={styles.btnRefresh} onPress={fetchSoste}>
                <Ionicons name="refresh" size={24} color="#111" />
            </TouchableOpacity>

            {/* === MESSAGGIO SE NESSUNA SOSTA CON GPS === */}
            {soste.length === 0 && !loading && (
                <View style={styles.emptyOverlay}>
                    <Ionicons name="location-outline" size={48} color="#aaa" />
                    <Text style={styles.emptyTitolo}>Nessuna sosta con GPS</Text>
                    <Text style={styles.emptyTesto}>
                        Registra una sosta con il bottone GPS nel Diario di Bordo
                        per vederla apparire qui sulla mappa.
                    </Text>
                </View>
            )}

            {/* === LEGENDA DEI COLORI DEI PIN === */}
            <View style={styles.legenda}>
                <View style={styles.legendaRiga}>
                    <View style={[styles.legendaPunto, { backgroundColor: '#fd8700ff' }]} />
                    <Text style={styles.legendaTesto}>Sosta</Text>
                </View>
                <View style={styles.legendaRiga}>
                    <View style={[styles.legendaPunto, { backgroundColor: '#34c759' }]} />
                    <Text style={styles.legendaTesto}>Corrente + Scarico</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    // La mappa occupa tutto lo schermo (flex: 1)
    map: { flex: 1 },

    loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
    loadingText: { color: '#666', fontSize: 15 },

    // Banner trasparente in alto con sfondo semi-scuro
    topBanner: {
        position: 'absolute', top: 16, left: 16,
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: 'rgba(0,0,0,0.55)',
        paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 20,
    },
    topBannerText: { color: '#fff', fontWeight: '700', fontSize: 14 },

    // Bottone fluttuante in basso a destra per centrare la mappa
    btnCentra: {
        position: 'absolute', bottom: 120, right: 16,
        backgroundColor: '#fd8700ff',
        width: 52, height: 52, borderRadius: 26,
        justifyContent: 'center', alignItems: 'center',
        elevation: 5,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25, shadowRadius: 4,
    },

    // Bottone di refresh manuale sotto al bottone centra
    btnRefresh: {
        position: 'absolute', bottom: 50, right: 16,
        backgroundColor: '#fff',
        width: 52, height: 52, borderRadius: 26,
        justifyContent: 'center', alignItems: 'center',
        elevation: 5,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25, shadowRadius: 4,
    },

    // Overlay centrato quando non ci sono soste GPS
    emptyOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.92)',
        padding: 40, gap: 12,
    },
    emptyTitolo: { fontSize: 20, fontWeight: '800', color: '#333', textAlign: 'center' },
    emptyTesto: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 22 },

    // Legenda pin in basso a sinistra
    legenda: {
        position: 'absolute', bottom: 50, left: 16,
        backgroundColor: 'rgba(255,255,255,0.92)',
        borderRadius: 12, padding: 10, gap: 6,
        elevation: 3,
    },
    legendaRiga: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    legendaPunto: { width: 12, height: 12, borderRadius: 6 },
    legendaTesto: { fontSize: 12, fontWeight: '600', color: '#333' },

    // Callout (fumetto sul pin)
    callout: { padding: 10, minWidth: 160, maxWidth: 220 },
    calloutTitolo: { fontSize: 15, fontWeight: '800', color: '#1c1c1e', marginBottom: 3 },
    calloutData: { fontSize: 12, color: '#888', marginBottom: 4 },
    calloutCamper: { fontSize: 12, color: '#fd8700ff', fontWeight: '700', marginBottom: 6 },
    calloutBadges: { flexDirection: 'row', gap: 6, marginBottom: 4 },
    badgeCorrente: { fontSize: 11, fontWeight: 'bold', color: '#856404', backgroundColor: '#fff3cd', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    badgeScarico: { fontSize: 11, fontWeight: 'bold', color: '#0c5460', backgroundColor: '#d1ecf1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    calloutVoto: { fontSize: 14, color: '#f4a800', letterSpacing: 2 },
});
