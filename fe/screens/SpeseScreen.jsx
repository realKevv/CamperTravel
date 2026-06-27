import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SpeseScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Spese</Text>
            <Text>Gestisci le tue Spese qui.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#cacacaff", alignItems: 'center', justifyContent: 'center', padding: 30 },
    title: { fontSize: 25, fontWeight: 'bold', color: '#333' },
});
