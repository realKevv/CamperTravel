const db = require('./db');

async function alterDB() {
    try {
        console.log("Renaming data_sosta to data_arrivo...");
        await db.query("ALTER TABLE soste_viaggi CHANGE COLUMN data_sosta data_arrivo DATE NOT NULL;");
        console.log("Adding data_partenza...");
        await db.query("ALTER TABLE soste_viaggi ADD COLUMN data_partenza DATE NULL AFTER data_arrivo;");
        console.log("Done!");
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        process.exit(0);
    }
}
alterDB();
