const audioManager = new AudioManager();
audioManager.preload();
document.body.addEventListener('click', () => {
    audioManager.play('ambiente');
}, { once: true });

const infoBoard = document.getElementById('info-board');
const racetrack = document.getElementById('racetrack');
const overlay = document.getElementById('winner-overlay');
const winnerInfo = document.getElementById('winner-info');
let trackWidth = 1200;

// --- INICIALIZACIÓN DEL CONFETI ---
const confettiCanvas = document.getElementById('confetti-canvas');
const myConfetti = confetti.create(confettiCanvas, {
  resize: true,
  useWorker: true
});
// ------------------------------------

function restartRace() {
    console.log('[CONTROL] Solicitando reinicio de carrera...');
    overlay.classList.add('hidden');
    window.api.send('restart-race');
}

window.api.on('initialize-race', (raceData) => {
    console.log('[RENDERER] Recibida orden de inicialización/reinicio.');
    trackWidth = raceData.settings.trackWidth;
    racetrack.style.width = `${trackWidth}px`;
    racetrack.innerHTML = ''; 
    infoBoard.innerHTML = '';

    const finishLine = document.createElement('div');
    finishLine.className = 'finish-line';
    racetrack.appendChild(finishLine);

    Object.values(raceData.participants).forEach((p, index) => {
        const infoPanel = document.createElement('div');
        infoPanel.className = 'runner-info';
        infoPanel.innerHTML = `<img src="${p.flagIcon}" alt="${p.name}"><span>${p.name}</span>`;
        infoBoard.appendChild(infoPanel);

        const runnerContainer = document.createElement('div');
        runnerContainer.id = p.id;
        runnerContainer.className = 'runner-container';
        runnerContainer.style.top = `${100 + (index * 250)}px`; 
        
        const dogSpriteElement = document.createElement('div');
        dogSpriteElement.id = `sprite-${p.id}`;
        dogSpriteElement.className = 'dog-sprite';
        dogSpriteElement.classList.add(`sprite-${p.id}`);
        
        runnerContainer.appendChild(dogSpriteElement);
        racetrack.appendChild(runnerContainer);
    });
});

window.api.on('update-race-state', (raceState) => {
    for (const id in raceState.participants) {
        const p = raceState.participants[id];
        const element = document.getElementById(id);
        if (element) {
            gsap.to(element, { x: p.position, duration: 0.5, ease: 'power2.out' });
        }
    }
});

window.api.on('show-impulse', ({ participantId, giftImage }) => {
    const participantElement = document.getElementById(participantId);
    if (!participantElement) return;
    const currentX = gsap.getProperty(participantElement, "x");
    const currentY = participantElement.offsetTop;
    const impulse = document.createElement('img');
    impulse.src = giftImage;
    impulse.className = 'impulse-effect';
    impulse.style.top = `${currentY + 100}px`; 
    impulse.style.left = `${currentX + 75}px`; 
    racetrack.appendChild(impulse);
    gsap.to(impulse, {
        opacity: 0, x: '-=50', y: '-=20', duration: 1, onComplete: () => impulse.remove()
    });
});

window.api.on('race-over', ({ winner }) => {
    winnerInfo.textContent = `¡Felicidades a ${winner.name}!`;
    overlay.classList.remove('hidden');

    // --- ¡AQUÍ DISPARAMOS EL CONFETI! ---
    myConfetti({
        particleCount: 150, // Cantidad de confeti
        spread: 180, // Qué tan ancho es el disparo
        origin: { y: 0.6 } // Desde dónde sale (un poco más abajo del centro)
    });
});

window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase(); 
    if (key === 'r') {
        restartRace();
        return;
    }
    if (key === '0') {
        console.log("Modo de prueba: Tecla '0' presionada. Enviando regalo 1.");
        audioManager.play('gift_1');
        window.api.send('send-test-gift', 0);
    } else if (key === 'x') {
        console.log("Modo de prueba: Tecla 'x' presionada. Enviando regalo 2.");
        audioManager.play('gift_2');
        window.api.send('send-test-gift', 1);
    }
});