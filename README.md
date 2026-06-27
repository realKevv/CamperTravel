# 🚐 Camper Travel App

Applicazione mobile full-stack per la gestione del proprio parco veicoli camper. Permette di tracciare i mezzi, registrare le soste di viaggio con geolocalizzazione GPS, monitorare le spese di manutenzione e ricevere avvisi sulle scadenze assicurative.

---

## 📋 Indice

- [Architettura del Progetto](#architettura-del-progetto)
- [Stack Tecnologico](#stack-tecnologico)
- [Struttura delle Cartelle](#struttura-delle-cartelle)
- [Schema del Database](#schema-del-database)
- [API Reference](#api-reference)
- [Installazione e Avvio](#installazione-e-avvio)
- [Variabili d'Ambiente](#variabili-dambiente)
- [Schermate dell'App](#schermate-dellapp)
- [TODO List — Cosa Manca](#todo-list--cosa-manca)

---

## Architettura del Progetto

```
┌─────────────────────────────────────────────────┐
│                  EXPO CLIENT                    │
│  (React Native – iOS / Android via Expo Go)     │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │   Home   │  │  Camper  │  │    Soste     │  │
│  │ Screen   │  │  Screen  │  │   Screen     │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
│                               ┌──────────────┐  │
│                               │    Spese     │  │
│                               │   Screen     │  │
│                               └──────────────┘  │
└─────────────────────┬───────────────────────────┘
                      │ HTTP/REST (fetch API)
                      │ EXPO_PUBLIC_API_URL
                      │
┌─────────────────────▼───────────────────────────┐
│           BACKEND — Node.js + Express           │
│           http://172.20.10.3:5000               │
│                                                 │
│  /api/camper   /api/soste   /api/spese          │
│  /api/stats    /api/test-db                     │
└─────────────────────┬───────────────────────────┘
                      │ mysql2 (connection pool)
                      │
┌─────────────────────▼───────────────────────────┐
│               MySQL Database                    │
│  camper | soste_viaggi | spese_manutenzione     │
└─────────────────────────────────────────────────┘
```

---

## Stack Tecnologico

### Frontend (`/fe`)

| Tecnologia | Versione | Ruolo |
|---|---|---|
| React Native | 0.81.5 | Framework UI mobile |
| Expo SDK | ~54.0.34 | Toolchain e servizi nativi |
| React Navigation (Drawer) | ^7.12.3 | Navigazione laterale |
| `expo-location` | ~19.0.8 | Geolocalizzazione GPS |
| `@react-native-community/datetimepicker` | 8.4.4 | Selettore data nativo |
| `react-native-reanimated` | ~4.1.1 | Animazioni fluide |
| `react-native-gesture-handler` | ~2.28.0 | Gesture system |
| `@expo/vector-icons` (Ionicons) | bundled | Icone vettoriali native |

### Backend (`/backend`)

| Tecnologia | Versione | Ruolo |
|---|---|---|
| Node.js | >= 18.x | Runtime server |
| Express | ^5.2.1 | Framework HTTP/REST |
| mysql2 | ^3.22.5 | Driver MySQL con Pool |
| dotenv | ^17.4.2 | Gestione variabili d'ambiente |
| cors | ^2.8.6 | Accesso cross-origin (Expo) |

---

## Struttura delle Cartelle

```
Camper-APP/
│
├── backend/
│   ├── .env                    # Credenziali DB e PORT (NON versionare)
│   ├── db.js                   # Pool di connessione MySQL
│   ├── server.js               # Entry point Express
│   └── routes/
│       ├── camper.js           # CRUD veicoli
│       ├── soste.js            # CRUD soste di viaggio
│       ├── spese.js            # CRUD spese manutenzione
│       └── stats.js            # Statistiche dashboard
│
├── fe/
│   ├── .env                    # EXPO_PUBLIC_API_URL
│   ├── App.js                  # Drawer Navigator e routing
│   ├── index.js                # Entry point (gesture handler import)
│   ├── app.json                # Configurazione Expo
│   ├── babel.config.js         # Preset Expo
│   ├── assets/
│   │   └── img/
│   │       └── foto1.jpg       # Immagine hero Home
│   └── screens/
│       ├── HomeScreen.jsx      # Dashboard + statistiche + alert scadenze
│       ├── CamperScreen.jsx    # Garage: lista + form CRUD camper
│       ├── SosteScreen.jsx     # Diario soste: lista + form + GPS
│       └── SpeseScreen.jsx     # Spese manutenzione (schermata base)
│
├── AGENTS.md                   # Regole per i tool AI (Expo v54)
└── README.md                   # Questo file
```

---

## Schema del Database

### Tabella `camper`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | |
| `marca` | VARCHAR | Es. "Fiat", "Mercedes" |
| `modello` | VARCHAR | Es. "Ducato", "Sprinter" |
| `targa` | VARCHAR UNIQUE | |
| `anno` | INT | |
| `km_attuali` | INT | Chilometraggio attuale |
| `scadenza_assicurazione` | DATE | Usato per gli alert in Home |

### Tabella `soste_viaggi`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | |
| `camper_id` | INT FK nullable | LEFT JOIN su `camper` |
| `nome_luogo` | VARCHAR NOT NULL | |
| `latitudine` | DECIMAL nullable | Acquisita via GPS |
| `longitudine` | DECIMAL nullable | Acquisita via GPS |
| `tipo_sosta` | VARCHAR nullable | Es. "Campeggio", "Sosta libera" |
| `ha_corrente` | TINYINT(1) | 0 = no, 1 = sì |
| `ha_scarico` | TINYINT(1) | 0 = no, 1 = sì |
| `voto` | INT nullable | 1-5 |
| `note` | TEXT nullable | Diario personale |
| `data_sosta` | DATE NOT NULL | |

### Tabella `spese_manutenzione`

| Colonna | Tipo | Note |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | |
| `camper_id` | INT FK nullable | |
| `tipo_spesa` | VARCHAR NOT NULL | Es. "Tagliando", "Gomme" |
| `descrizione` | TEXT nullable | |
| `costo` | DECIMAL NOT NULL | In euro |
| `km_intervento` | INT nullable | Km al momento dell'intervento |
| `data_spesa` | DATE NOT NULL | |

---

## API Reference

> Base URL: `http://<HOST_IP>:5000/api`

### Camper

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/camper` | Lista tutti i camper |
| `POST` | `/camper` | Crea un nuovo camper |
| `PUT` | `/camper/:id` | Aggiorna un camper |
| `DELETE` | `/camper/:id` | Elimina un camper |

### Soste

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/soste` | Lista tutte le soste (LEFT JOIN camper) |
| `POST` | `/soste` | Registra una nuova sosta |
| `PUT` | `/soste/:id` | Modifica una sosta esistente |
| `DELETE` | `/soste/:id` | Elimina una sosta |

### Spese Manutenzione

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/spese` | Lista tutte le spese (INNER JOIN camper) |
| `POST` | `/spese` | Registra una nuova spesa |

### Stats & Utility

| Metodo | Endpoint | Descrizione |
|---|---|---|
| `GET` | `/stats` | Conteggi totali + prima scadenza assicurazione |
| `GET` | `/test-db` | Health check connessione database |

---

## Installazione e Avvio

### Prerequisiti

- Node.js >= 18.x
- MySQL >= 8.x in esecuzione locale
- Expo Go installato sul proprio dispositivo mobile
- Il PC e il telefono devono essere **sulla stessa rete Wi-Fi**

### 1. Clona il repository

```bash
git clone <url-repository>
cd Camper-APP
```

### 2. Setup del Database

Crea il database MySQL e le tabelle usando lo schema descritto sopra oppure importa il dump SQL se disponibile.

### 3. Backend

```bash
cd backend
npm install

# Crea il file .env con le tue credenziali (vedi sezione variabili)
cp .env.example .env

# Avvio del server
node server.js
```

Il server sarà disponibile su `http://0.0.0.0:5000`.

### 4. Frontend (Expo)

```bash
cd fe
npm install

# Configura l'IP del tuo PC nel .env
# EXPO_PUBLIC_API_URL=http://TUO_IP:5000/api

npx expo start -c
```

Scansiona il QR code con Expo Go sul tuo telefono.

> ⚠️ **Importante:** L'IP `172.20.10.3` è hardcoded come fallback in molti screen. Se cambi rete, aggiorna il file `.env` del frontend.

---

## Variabili d'Ambiente

### `backend/.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tua_password
DB_NAME=camper_db
PORT=5000
```

### `fe/.env`

```env
EXPO_PUBLIC_API_URL=http://172.20.10.3:5000/api
```

> I file `.env` non devono essere mai committati su Git. Sono già inclusi nel `.gitignore`.

---

## Schermate dell'App

| Schermata | Stato | Descrizione |
|---|---|---|
| **Home** | ✅ Completa | Dashboard con statistiche, immagine hero, alert assicurazioni in scadenza |
| **I Miei Camper** | ✅ Completa | Lista camper con CRUD completo, DateTimePicker per le date |
| **Diario Soste** | ✅ Completa | Lista soste con FlatList, form modale, geolocalizzazione GPS, modifica ed eliminazione |
| **Spese Manutenzione** | ⚠️ Scheletro | Schermata vuota — da implementare |

---

## TODO List — Cosa Manca

### 🔴 Critico / Bloccante

- [ ] **`SpeseScreen.jsx` — Implementazione completa**: La schermata è uno scheletro vuoto. Mancano completamente FlatList, form modale, logica CRUD (GET, POST, PUT, DELETE) e stili. È la funzionalità più mancante del progetto.
- [ ] **`spese.js` backend — Route PUT e DELETE mancanti**: Esistono solo POST e GET. Non è possibile modificare o eliminare una spesa senza aggiungere queste route (analoghe a quelle già implementate per le soste).
- [ ] **`spese.js` backend — INNER JOIN invece di LEFT JOIN**: La query GET usa `INNER JOIN` su `camper`, il che significa che le spese senza un camper associato non vengono mai mostrate. Da cambiare in `LEFT JOIN`.

### 🟡 Importante / Alta Priorità

- [ ] **Autenticazione utente**: Non esiste alcun sistema di login. Chiunque conosca l'IP del server può leggere e modificare tutti i dati. Implementare almeno un sistema JWT o una password monouso per accesso locale.
- [ ] **Filtraggio soste per camper**: Attualmente la lista mostra tutte le soste di tutti i veicoli. Aggiungere un filtro/dropdown per vedere solo le soste di un camper specifico.
- [ ] **Selezione camper da lista nel form soste**: Il campo "ID Camper associato" richiede di inserire un numero intero a mano — inaccettabile per l'utente. Va sostituito con un Picker/Dropdown che mostra la lista camper disponibile.
- [ ] **Selezione camper da lista nel form spese**: Stesso problema del punto sopra, per la schermata spese.
- [ ] **Gestione errori API in SosteScreen**: Il catch del fetch non mostra più Alert all'utente (rimosso in un refactor). Ripristinare la notifica visiva in caso di errore di rete.
- [ ] **Alert scadenza assicurazione più intelligente**: Attualmente mostra solo la prima scadenza trovata in database. Implementare logica per mostrare tutti i camper con scadenza entro 30 giorni.

### 🟢 Miglioramenti / Backlog

- [ ] **Sezione Mappa**: Aggiungere una schermata con mappa interattiva (es. `react-native-maps`) che visualizzi i pin di tutte le soste registrate con coordinate GPS.
- [ ] **Statistiche avanzate in Home**: Espandere la dashboard con grafico dei costi mensili, km totali percorsi, media voti delle soste.
- [ ] **Foto delle soste**: Permettere di allegare una foto (scattata o dalla galleria) a ogni sosta tramite `expo-image-picker`.
- [ ] **Esportazione dati**: Funzione per esportare le soste o le spese in CSV o PDF (utile per assicurazioni, rimborsi km, ecc.).
- [ ] **Modalità offline / caching**: Salvare localmente (es. con `AsyncStorage` o `expo-sqlite`) i dati già scaricati per permettere la consultazione senza connessione al backend.
- [ ] **Dark Mode**: Implementare il tema scuro (seguendo le impostazioni di sistema).
- [ ] **Deploy del backend**: Attualmente gira solo su rete locale. Valutare deploy su Railway, Render, o VPS per accesso remoto da qualsiasi rete.

---

## Note per gli Sviluppatori

- La versione Expo SDK è fissata a **54.0.x**. Prima di installare qualsiasi nuovo pacchetto usare sempre `npx expo install <pacchetto>` (mai `npm install` diretto) per garantire la compatibilità di versione.
- Il Babel plugin di Reanimated è **auto-iniettato** da Expo SDK 54 — non va aggiunto manualmente a `babel.config.js` per evitare conflitti.
- Il file `index.js` deve avere `import 'react-native-gesture-handler'` come **prima riga assoluta** o il Drawer Navigator crasha all'avvio.
