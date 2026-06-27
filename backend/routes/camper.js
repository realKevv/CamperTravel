const express = require('express');
const router = express.Router();
const db = require('../db');

// GET tutti i camper
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM camper ORDER BY id DESC');
        res.status(200).json(rows);
    } catch (err) {
        console.error("❌ Errore lettura camper:", err.message);
        res.status(500).json({ errore: "Impossibile recuperare i camper" });
    }
});

router.post('/', async (req, res) => {
    const { marca, modello, targa, km_attuali, anno_immatricolazione, scadenza_assicurazione } = req.body;

    if (!marca || !modello) {
        return res.status(400)
            .json({ messaggio: "Marca e Modello sono obbligatori!" });
    }

    try {
        const query = `insert into camper (marca, modello, targa, km_attuali, anno_immatricolazione, scadenza_assicurazione)
        values (?, ?, ?, ?, ?, ?)`

        const [result] = await db.query(query, [marca, modello, targa, km_attuali || 0, anno_immatricolazione || null, scadenza_assicurazione || null]);
        res.status(201).json({
            messaggio: "Camper aggiunto con successo!",
            id_camper_creato: result.insertId
        });
    }
    catch (err) {
        console.error("❌ Errore inserimento camper:", err.message);

        res.status(500).json({ errore: "impossibile salvare il camper: " + err.message })
    }

})

router.put("/:id", async (req, res) => {

    const { id } = req.params;
    const { marca, modello, targa, km_attuali, anno_immatricolazione, scadenza_assicurazione } = req.body;

    if (!marca || !modello) {
        return res.status(400).json({ errore: "Marca e modello sono obbligatori per l'aggiornamento!" });
    }

    try {
        const query = ` UPDATE camper
       SET marca = ?, 
       modello = ?, 
       targa = ?, 
       km_attuali = ?, 
       anno_immatricolazione = ?,
       scadenza_assicurazione = ?
       WHERE id = ?
        `;

        const [result] = await db.query(query, [marca, modello, targa, km_attuali || 0, anno_immatricolazione || null, scadenza_assicurazione || null, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ errore: "Camper non trovato" });
        }
        res.json({ messaggio: "Camper aggiornato con successo!" });

    } catch (err) {
        console.error("errore aggiornamento camper", err.message);
        return res.status(500).json({ errore: "impossibile aggiornare il camper: " + err.message });
    }

})
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM camper WHERE id = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ errore: "Camper non trovato! Impossibile eliminare." });
        }

        res.status(200).json({ messaggio: "Camper eliminato dal sistema con successo!" });

    } catch (err) {
        console.error("❌ Errore eliminazione camper:", err.message);

        res.status(500).json({
            errore: "Impossibile eliminare il camper. Verifica che non ci siano spese o soste collegate ad esso.",
            dettagli: err.message
        });
    }
});


/*assicurazione*/
router.patch('/:id/assicurazione', async (req, res) => {
    const camperId = req.params.id;
    const { nuova_scadenza } = req.body;

    try {
        await db.query(
            'UPDATE camper SET scadenza_assicurazione = ? WHERE id = ?',
            [nuova_scadenza, camperId]
        );

        res.json({ messaggio: "✅ Scadenza aggiornata con successo!" });
    } catch (err) {
        console.error("Errore aggiornamento scadenza:", err);
        res.status(500).json({ errore: "Impossibile aggiornare il database" });
    }
});


module.exports = router;