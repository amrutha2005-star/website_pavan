/* ==========================================================================
   CANVAS PETALS & HEARTS FLOATING SYSTEM
   ========================================================================== */
const canvas = document.getElementById('animationCanvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
});

// Particle configuration
const particles = [];
const explosionParticles = [];
const petalColors = ['#FFF0F2', '#FFE3E8', '#FFB7C5', '#FFD1DC', '#E2ECE9'];
const heartColors = ['#B76E79', '#C5A059', '#FF4D6D', '#FF758F', '#FFB3C1'];

class Particle {
    constructor(isExplosion = false, x = 0, y = 0) {
        this.isExplosion = isExplosion;
        if (isExplosion) {
            this.x = x;
            this.y = y;
            // Explosion particles spray outwards and float up
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - Math.random() * 3; // biased upwards
            this.size = Math.random() * 12 + 6;
            this.alpha = 1;
            this.color = heartColors[Math.floor(Math.random() * heartColors.length)];
            this.type = Math.random() > 0.3 ? 'heart' : 'sparkle';
        } else {
            // Ambient falling particles
            this.reset();
            // Start at random y positions initially
            this.y = Math.random() * height;
        }
    }

    reset() {
        this.x = Math.random() * width;
        this.y = -20;
        this.size = Math.random() * 10 + 6;
        this.speed = Math.random() * 1.5 + 0.8;
        this.vx = Math.random() * 1 - 0.5;
        this.vy = this.speed;
        this.angle = Math.random() * Math.PI * 2;
        this.spinSpeed = Math.random() * 0.02 - 0.01;
        this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
        this.type = Math.random() > 0.4 ? 'petal' : 'heart';
        this.alpha = Math.random() * 0.4 + 0.4;
    }

    update() {
        if (this.isExplosion) {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.05; // gravity gravity pulling down slightly
            this.vx *= 0.98; // air resistance
            this.alpha -= 0.015; // fade out
            if (this.alpha <= 0) return false;
            return true;
        } else {
            this.x += this.vx;
            this.y += this.vy;
            this.angle += this.spinSpeed;
            this.vx += Math.sin(this.angle) * 0.01; // sway in breeze

            if (this.y > height + 20 || this.x < -20 || this.x > width + 20) {
                this.reset();
            }
            return true;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle || 0);

        if (this.type === 'heart') {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            // Heart shape drawing
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-this.size/2, -this.size/2, -this.size, 0, 0, this.size);
            ctx.bezierCurveTo(this.size, 0, this.size/2, -this.size/2, 0, 0);
            ctx.fill();
        } else if (this.type === 'petal') {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            // Oval leaf/petal shape
            ctx.ellipse(0, 0, this.size, this.size / 2, Math.PI / 4, 0, 2 * Math.PI);
            ctx.fill();
        } else if (this.type === 'sparkle') {
            // Shiny gold diamond sparkle
            ctx.fillStyle = '#C5A059';
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size/2, 0);
            ctx.lineTo(0, this.size);
            ctx.lineTo(-this.size/2, 0);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }
}

// Initialize ambient particles
const particleCount = 45;
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle(false));
}

// Particle loop
function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update & Draw ambient particles
    particles.forEach((p) => {
        p.update();
        p.draw();
    });

    // Update & Draw explosion particles (filtering out dead ones)
    for (let i = explosionParticles.length - 1; i >= 0; i--) {
        const p = explosionParticles[i];
        if (p.update()) {
            p.draw();
        } else {
            explosionParticles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Trigger love shower
function spawnLoveShower(x, y) {
    const explosionCount = 80;
    for (let i = 0; i < explosionCount; i++) {
        explosionParticles.push(new Particle(true, x, y));
    }
}

/* ==========================================================================
   INTERACTIVE MESSAGE ENVELOPE Mechanics
   ========================================================================== */
const envelope = document.getElementById('envelope');
const waxSeal = document.getElementById('waxSeal');
const loveLetter = document.getElementById('loveLetter');

function toggleEnvelope(e) {
    e.stopPropagation();
    envelope.classList.toggle('open');
    
    // Spawn subtle heart burst on open
    if (envelope.classList.contains('open')) {
        const rect = envelope.getBoundingClientRect();
        const sealX = rect.left + rect.width / 2;
        const sealY = rect.top + 80;
        setTimeout(() => {
            spawnLoveShower(sealX, sealY);
        }, 400); // align with opening animation
    }
}

envelope.addEventListener('click', toggleEnvelope);
waxSeal.addEventListener('click', toggleEnvelope);

// Prevent clicks on the letter text from closing the envelope instantly
loveLetter.addEventListener('click', (e) => {
    e.stopPropagation();
});

// Shower Love Button Trigger
const btnLove = document.getElementById('btnLove');
btnLove.addEventListener('click', (e) => {
    const rect = btnLove.getBoundingClientRect();
    const triggerX = rect.left + rect.width / 2;
    const triggerY = rect.top;
    spawnLoveShower(triggerX, triggerY);
    
    // Quick micro-animation scale
    btnLove.style.transform = 'scale(0.95)';
    setTimeout(() => {
        btnLove.style.transform = '';
    }, 150);
});

/* ==========================================================================
   COUNTDOWN TIMER IMPLEMENTATION
   ========================================================================== */
function initializeCountdowns() {
    const countdowns = document.querySelectorAll('.countdown');
    
    countdowns.forEach((container) => {
        const targetDateStr = container.getAttribute('data-date');
        const targetDate = new Date(targetDateStr).getTime();
        
        const daysEl = container.querySelector('.days');
        const hoursEl = container.querySelector('.hours');
        const minutesEl = container.querySelector('.minutes');
        const secondsEl = container.querySelector('.seconds');
        
        function updateTimer() {
            const now = new Date().getTime();
            const distance = targetDate - now;
            
            if (distance < 0) {
                // If event has passed or is today
                container.innerHTML = `<p class="countdown-passed">♥ The Beautiful Day is Here! ♥</p>`;
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            daysEl.textContent = String(days).padStart(2, '0');
            hoursEl.textContent = String(hours).padStart(2, '0');
            minutesEl.textContent = String(minutes).padStart(2, '0');
            secondsEl.textContent = String(seconds).padStart(2, '0');
        }
        
        updateTimer();
        setInterval(updateTimer, 1000);
    });
}
initializeCountdowns();

/* ==========================================================================
   GALLERY FILTER ENGINE
   ========================================================================== */
const filterButtons = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        // Remove active class
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filterValue = btn.getAttribute('data-filter');
        
        galleryItems.forEach((item) => {
            if (filterValue === 'all' || item.classList.contains(filterValue)) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 50);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300); // match transition
            }
        });
    });
});

/* ==========================================================================
   SCROLL REVEAL ANIMATIONS (Intersection Observer)
   ========================================================================== */
const revealOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target); // trigger once
        }
    });
}, revealOptions);

const elementsToAnimate = document.querySelectorAll('.animate-on-scroll, .timeline-item');
elementsToAnimate.forEach((el) => {
    observer.observe(el);
});

/* ==========================================================================
   MUSIC PLAYER & WEB AUDIO SYNTHESIZER FALLBACK
   ========================================================================== */
const musicPlayer = document.getElementById('musicPlayer');
const bgMusic = document.getElementById('bgMusic');
const musicWave = document.getElementById('musicWave');

// Synthesizer State
let audioCtx = null;
let synthInterval = null;
let isSynthPlaying = false;
let currentChordIndex = 0;

// Romantic Music Box Progression in C Major / F Major / A Minor
const chords = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
    [349.23, 440.00, 523.25, 659.25], // Fmaj7 (F4, A4, C5, E5)
    [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
    [293.66, 349.23, 440.00, 587.33]  // Dm7/G (D4, F4, A4, D5)
];

function playChime(freq) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    
    osc.type = 'triangle'; // sweet music box tone
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // High pass and low pass to create a dreamy bell chime
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 0.08); // soft attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0); // long release
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 3.1);
}

function startWebAudioSynth() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (isSynthPlaying) return;
    
    isSynthPlaying = true;
    let step = 0;
    
    synthInterval = setInterval(() => {
        const chord = chords[currentChordIndex];
        // Slow arpeggio chime note
        const freq = chord[step % chord.length];
        playChime(freq);
        
        step++;
        // Cycle chords every 4 notes
        if (step % 4 === 0) {
            currentChordIndex = (currentChordIndex + 1) % chords.length;
        }
    }, 1100); // slow tempo
}

function stopWebAudioSynth() {
    if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
    }
    isSynthPlaying = false;
}

// Toggle overall music playback
function toggleMusic() {
    if (musicPlayer.classList.contains('playing')) {
        // Stop both MP3 stream and synth fallback
        bgMusic.pause();
        stopWebAudioSynth();
        musicPlayer.classList.remove('playing');
    } else {
        musicPlayer.classList.add('playing');
        
        // Attempt to play the high-quality MP3 audio track
        bgMusic.play()
            .then(() => {
                console.log("MP3 stream playback started successfully.");
            })
            .catch((err) => {
                console.warn("MP3 streaming failed or was blocked. Launching beautiful Web Audio synthesized bell chimes fallback instead:", err);
                startWebAudioSynth();
            });
    }
}

musicPlayer.addEventListener('click', toggleMusic);
