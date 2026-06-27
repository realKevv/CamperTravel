const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. INSERIRE UNA SPESA/MANUTENZIONE (POST)
router.post('/', async (req, res) => {
    // Estraiamo i campi reali della tabella spese_manutenzione
    const { camper_id, tipo_spesa, descrizione, costo, km_intervento, data_spesa } = req.body;

    // Validazione sui campi NOT NULL
    if (!tipo_spesa || !costo || !data_spesa) {
        return res.status(400).json({ errore: "I campi tipo_spesa, costo e data_spesa sono obbligatori!" });
    }

    try {
        const query = `
            INSERT INTO spese_manutenzione (camper_id, tipo_spesa, descrizione, costo, km_intervento, data_spesa) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            camper_id || null,
            tipo_spesa,
            descrizione || null,
            costo,
            km_intervento || null,
            data_spesa
        ]);

        res.status(201).json({
            messaggio: "Spesa di manutenzione registrata con successo!",
            spesaId: result.insertId
        });
    } catch (err) {
        console.error("❌ Errore inserimento spesa:", err.message);
        res.status(500).json({ errore: "Impossibile salvare la spesa: " + err.message });
    }
});

// 2. LEGGERE LE SPESE CON INNER JOIN (GET)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT spese_manutenzione.*, camper.marca, camper.modello 
            FROM spese_manutenzione
            INNER JOIN camper ON spese_manutenzione.camper_id = camper.id
            ORDER BY spese_manutenzione.data_spesa DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json(rows);
    } catch (err) {
        console.error("❌ Errore recupero spese:", err.message);
        res.status(500).json({ errore: "Impossibile recuperare le spese" });
    }
});

module.exports = router;