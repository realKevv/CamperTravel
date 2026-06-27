const express = require('express');
require('dotenv').config();
const db = require('./db');
const cors = require('cors');

const app = express();
app.use(cors());

const speseRoutes = require('./routes/spese');
const sosteRoutes = require('./routes/soste');
const camperRoutes = require('./routes/camper');
const statsRoutes = require('./routes/stats');

app.use(express.json());

app.use('/api/camper', camperRoutes);
app.use('/api/soste', sosteRoutes);
app.use('/api/spese', speseRoutes);
app.use('/api/stats', statsRoutes);






app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SHOW TABLES');
        res.json({ messaggio: "DATABASE CONNESSO ALLA PERFEZIONE!", tabelle_trovate: rows });
    } catch (err) {
        res.status(500).json({ errore: "Il database non risponde", dettagli: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server backend avviato su http://172.20.10.3:${PORT}`);
});