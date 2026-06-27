const express = require('express');
const router = express.Router();
const db = require('../db');



router.get('/', async (req, res) => {
    try {
        const [[camper]] = await db.query('SELECT COUNT(*) AS totale FROM camper');
        const [[soste]] = await db.query('SELECT COUNT(*) AS totale FROM soste_viaggi');
        const [[spese]] = await db.query('SELECT COUNT(*) AS totale FROM spese_manutenzione');

        // 🔥 LA MAGIA SQL: Cerchiamo l'assicurazione più vicina alla scadenza
        // DATEDIFF calcola in automatico la differenza in giorni tra la scadenza e OGGI (CURDATE)
        const [scadenzeRows] = await db.query(`
            SELECT marca, modello, DATEDIFF(scadenza_assicurazione, CURDATE()) AS giorni_mancanti 
            FROM camper 
            WHERE scadenza_assicurazione IS NOT NULL 
              AND scadenza_assicurazione >= CURDATE()
              AND DATEDIFF(scadenza_assicurazione, CURDATE()) <= 14
            ORDER BY giorni_mancanti ASC 
            LIMIT 1
        `);

        const scadenzaImminente = scadenzeRows[0] || null;

        res.json({
            camper: camper.totale,
            soste: soste.totale,
            spese: spese.totale,
            scadenza: scadenzaImminente
        });
    } catch (err) {
        console.error("Errore query statistiche:", err);
        res.status(500).json({ errore: "Impossibile calcolare le statistiche" });
    }
});

module.exports = router;