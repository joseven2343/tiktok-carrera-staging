// AudioManager.js - Nuestro Catálogo de Sonidos Precargados

class AudioManager {
    constructor() {
        this.sounds = {};
    }

    preload() {
        console.log('[AUDIO] Precargando todos los sonidos...');
        
        // --- PANEL DE CONTROL DE SONIDO ---
        // ¡Aquí es donde controlas todo!
        // Simplemente cambia el número de 'volume' para cada sonido.
        const soundsToLoad = {
            'ambiente': {
                src: 'assets/audio/ambient.mp3',
                volume: 0.05, // <-- ¡Aquí controlas el volumen de la música de ambiente! (20%)
                loop: true   // Le decimos que este sonido debe repetirse
            },
            'gift_1': {
                src: 'assets/audio/gift_1.mp3',
                volume: 1.0, // <-- ¡Aquí controlas el volumen del regalo 1! (80%)
                loop: false
            },
            'gift_2': {
                src: 'assets/audio/gift_2.mp3',
                volume: 0.6, // <-- ¡Aquí controlas el volumen del regalo 2! (80%)
                loop: false
            }
        };

        for (const key in soundsToLoad) {
            const soundData = soundsToLoad[key];
            const newSound = new Audio(soundData.src);
            
            // Asignamos el volumen y el loop desde nuestro panel de control.
            newSound.volume = soundData.volume;
            newSound.loop = soundData.loop;

            this.sounds[key] = newSound;
        }
        
        console.log('[AUDIO] Sonidos precargados y listos.');
    }

    play(soundName) {
        const sound = this.sounds[soundName];
        if (sound) {
            // Si el sonido no está en bucle, lo reiniciamos para poder tocarlo de nuevo.
            if (!sound.loop) {
                sound.currentTime = 0;
            }
            sound.play();
        } else {
            console.error(`[AUDIO] Error: El sonido llamado "${soundName}" no existe.`);
        }
    }
}