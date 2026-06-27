const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
    const { camper_id, nome_luogo, latitudine, longitudine, tipo_sosta, ha_corrente, ha_scarico, voto, note, data_arrivo, data_partenza } = req.body;

    if (!nome_luogo || !data_arrivo) {
        return res.status(400).json({ errore: "I campi nome_luogo e data_arrivo sono obbligatori!" });
    }

    try {
        const query = `
            INSERT INTO soste_viaggi 
            (camper_id, nome_luogo, latitudine, longitudine, tipo_sosta, ha_corrente, ha_scarico, voto, note, data_arrivo, data_partenza)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            camper_id || null,
            nome_luogo,
            latitudine || null,
            longitudine || null,
            tipo_sosta || null,
            ha_corrente || 0,
            ha_scarico || 0,
            voto || null,
            note || null,
            data_arrivo,
            data_partenza || null
        ]);

        res.status(201).json({
            messaggio: "Sosta viaggio geolocalizzata registrata con successo!",
            sostaViaggioId: result.insertId
        });

    } catch (err) {
        console.error("❌ Errore inserimento sosta:", err.message);
        res.status(500).json({ errore: "Impossibile registrare la sosta: " + err.message });
    }
});

router.get("/", async (req, res) => {
    try {
        const query = `
            SELECT soste_viaggi.*, camper.marca, camper.modello
            FROM soste_viaggi
            LEFT JOIN camper ON soste_viaggi.camper_id = camper.id
            ORDER BY soste_viaggi.data_arrivo DESC
        `;

        const [rows] = await db.query(query);
        res.status(200).json(rows);

    } catch (err) {
        console.error("❌ Errore lettura soste_viaggi:", err.message);
        res.status(500).json({ errore: "Impossibile leggere le soste viaggio" });
    }
});


// ROTTA PUT: Modifica una sosta esistente
router.put('/:id', async (req, res) => {
    const { camper_id, nome_luogo, latitudine, longitudine, tipo_sosta, ha_corrente, ha_scarico, voto, note, data_arrivo, data_partenza } = req.body;
    try {
        await db.query(
            `UPDATE soste_viaggi SET camper_id=?, nome_luogo=?, latitudine=?, longitudine=?, tipo_sosta=?, ha_corrente=?, ha_scarico=?, voto=?, note=?, data_arrivo=?, data_partenza=? WHERE id=?`,
            [camper_id || null, nome_luogo, latitudine || null, longitudine || null, tipo_sosta || null, ha_corrente || 0, ha_scarico || 0, voto || null, note || null, data_arrivo, data_partenza || null, req.params.id]
        );
        res.status(200).json({ messaggio: "Sosta aggiornata!" });
    } catch (err) { res.status(500).json({ errore: err.message }); }
});

// ROTTA DELETE: Elimina una sosta
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM soste_viaggi WHERE id = ?', [req.params.id]);
        res.status(200).json({ messaggio: "Sosta eliminata!" });
    } catch (err) { res.status(500).json({ errore: err.message }); }
});

module.exports = router;

