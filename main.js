const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const express = require('express'); // <-- AÑADIDO: Importamos Express

let config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
let mainWindow;
let raceInProgress = true; 

const raceState = {
    participants: {},
    settings: config.raceSettings
};

function initializeRaceState() {
    raceInProgress = true;
    config.participants.forEach(p => {
        raceState.participants[p.id] = { ...p, position: 0 };
    });
    console.log('[SISTEMA] Estado de la carrera reiniciado a cero.');
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 800,
        title: 'Perropolis',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
    });
    mainWindow.loadFile('index.html');
    mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.send('initialize-race', { ...raceState, giftMappings: config.giftMappings });
    });
}

function handleGift(giftEvent) {
    if (!raceInProgress) {
        console.log('[SISTEMA] La carrera ha terminado. Regalo ignorado.');
        return;
    }
    const giftMapping = config.giftMappings.find(g => g.giftId === giftEvent.giftId);
    if (!giftMapping) return;
    const participant = raceState.participants[giftMapping.pushes];
    if (participant) {
        participant.position += giftMapping.power * giftEvent.repeatCount;
        if (participant.position >= raceState.settings.trackWidth) {
            raceInProgress = false;
            console.log(`[SISTEMA] ¡Carrera terminada! Ganador: ${participant.name}`);
            mainWindow.webContents.send('race-over', { winner: participant });
        }
        mainWindow.webContents.send('update-race-state', raceState);
        mainWindow.webContents.send('show-impulse', { 
            participantId: giftMapping.pushes,
            giftImage: giftMapping.image
        });
    }
}

// ==========================================================
// --- NUEVO CÓDIGO: SERVIDOR WEB PARA WEBHOOKS ---
// ==========================================================
function startWebhookServer() {
    const webServer = express();
    const port = 3000; // Usaremos el puerto 3000 para escuchar.

    // Endpoint para mover los personajes.
    // Ejemplo de llamada: http://localhost:3000/mover?animal=perro&regalos=1
    webServer.get('/mover', (req, res) => {
        const animalId = req.query.animal; // 'perro' o 'gato'
        const giftCount = parseInt(req.query.regalos) || 1; // Número de regalos, por defecto 1

        if (!animalId) {
            return res.status(400).send('Error: Falta el parametro "animal".');
        }

        // Buscamos el giftId que corresponde al animal
        const giftMapping = config.giftMappings.find(g => g.pushes === animalId);
        
        if (giftMapping) {
            console.log(`[WEBHOOK] Recibido comando para mover a: ${animalId}, ${giftCount} veces.`);
            // Llamamos a la función principal del juego con los datos correctos
            handleGift({ giftId: giftMapping.giftId, repeatCount: giftCount });
            res.send(`Comando para mover a '${animalId}' recibido.`);
        } else {
            res.status(404).send(`Error: No se encontró un animal con el id '${animalId}'.`);
        }
    });

    webServer.listen(port, () => {
        console.log(`[SERVIDOR WEB] Escuchando para Webhooks en http://localhost:${port}`);
    });
}
// ==========================================================
// --- FIN DEL NUEVO CÓDIGO ---
// ==========================================================

app.whenReady().then(() => {
    fs.writeFileSync(path.join(__dirname, 'preload.js'), `
        const { contextBridge, ipcRenderer } = require('electron');
        contextBridge.exposeInMainWorld('api', {
            send: (channel, ...args) => ipcRenderer.send(channel, ...args),
            on: (channel, callback) => ipcRenderer.on(channel, (event, ...args) => callback(...args))
        });
    `);
    initializeRaceState();
    createWindow();
    startWebhookServer(); // <-- AÑADIDO: Iniciamos nuestro servidor web.
});

ipcMain.on('send-test-gift', (event, giftIndex) => {
    if (config.giftMappings[giftIndex]) {
        const testGift = config.giftMappings[giftIndex];
        console.log(`[TEST] Enviando regalo simulado: ${testGift.name}`);
        handleGift({ giftId: testGift.giftId, repeatCount: 1 });
    }
});

ipcMain.on('restart-race', () => {
    initializeRaceState();
    mainWindow.webContents.send('initialize-race', { ...raceState, giftMappings: config.giftMappings });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});