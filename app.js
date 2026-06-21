// EcoPulse - 8-Bit Retro Carbon Dashboard Logic

// --- Constants & Mathematical Factors ---
const EMISSION_FACTORS = {
    electricity: {
        delhi: 0.82,      // Coal-dominant grid
        maharashtra: 0.75, // Mixed grid
        tamilnadu: 0.62,   // Higher solar/wind mix
        himachal: 0.10     // Hydro-dominant grid
    },
    transport: {
        'petrol-car': 0.18,
        'diesel-car': 0.17,
        'ev': 0.05,
        'public': 0.04,
        'bicycle': 0.00
    },
    diet: {
        'meat-heavy': 250, // kg CO2 / month
        'vegetarian': 120, // kg CO2 / month
        'vegan': 60        // kg CO2 / month
    },
    shopping: {
        clothing: 10,      // kg CO2 per item
        tech: 80           // kg CO2 per device
    }
};

const QUESTS = [
    { id: 'vampire', name: 'SLAY STANDBY VAMPIRE', desc: 'Unplugged all standby devices today', co2: 0.5, xp: 50 },
    { id: 'beef', name: 'MEATLESS COMBATANT', desc: 'Ate a vegetarian or vegan meal today', co2: 1.8, xp: 80 },
    { id: 'voyager', name: 'GREEN VOYAGER', desc: 'Biked, walked, or took public transit', co2: 1.5, xp: 100 },
    { id: 'shower', name: 'AQUA GUARDIAN', desc: 'Kept shower time under 5 minutes', co2: 0.3, xp: 40 },
    { id: 'repair', name: 'REPAIR WIZARD', desc: 'Repaired an item instead of buying new', co2: 2.0, xp: 120 },
    { id: 'recycler', name: 'WASTE SORTER', desc: 'Sorted and recycled household waste', co2: 0.2, xp: 30 }
];

// --- Audio Synthesizer (Web Audio API) ---
let audioCtx = null;
let sfxEnabled = true;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(freqs, type = 'sine', duration = 0.1) {
    if (!sfxEnabled) return;
    initAudio();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = type;
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Quick volume envelope to avoid clicks
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    // Play sequence of frequencies (for bleeps and fanfares)
    let time = audioCtx.currentTime;
    freqs.forEach((f, index) => {
        osc.frequency.setValueAtTime(f, time + (index * (duration / freqs.length)));
    });
    
    osc.start(time);
    osc.stop(time + duration);
}

// Predefined sound clips
const sfx = {
    click: () => playSound([440, 880], 'square', 0.08),
    success: () => playSound([523.25, 659.25, 783.99, 1046.50], 'triangle', 0.25),
    levelUp: () => playSound([261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51], 'square', 0.4),
    error: () => playSound([150, 100], 'sawtooth', 0.2),
    reset: () => playSound([800, 400, 200, 100], 'sine', 0.3)
};

// --- Application State ---
let state = {
    onboarded: false,
    region: 'delhi',
    electricity: 250,
    transit: 'petrol-car',
    distance: 20,
    diet: 'meat-heavy',
    shopping: 3,
    
    // Live scores
    baselineCO2: 0,
    currentCO2: 0,
    xp: 0,
    streak: 0,
    lastQuestDate: null,
    completedQuestsToday: []
};

// --- Core Logic & Math Engine ---
function calculateCarbon(data) {
    const electricityCO2 = data.electricity * EMISSION_FACTORS.electricity[data.region];
    const transportCO2 = data.distance * 30 * EMISSION_FACTORS.transport[data.transit];
    const dietCO2 = EMISSION_FACTORS.diet[data.diet];
    const shoppingCO2 = data.shopping * EMISSION_FACTORS.shopping.clothing; // baseline clothes
    
    return Math.round(electricityCO2 + transportCO2 + dietCO2 + shoppingCO2);
}

function updateCityAesthetics() {
    const viewport = document.getElementById('city-viewport');
    const stageDisplay = document.getElementById('stage-display');
    const co2 = state.currentCO2;
    
    viewport.className = 'city-viewport';
    
    if (co2 >= 350) {
        viewport.classList.add('polluted-state');
        stageDisplay.innerText = "STAGE: 1 - INDUSTRIAL WASTELAND";
        stageDisplay.style.borderColor = 'var(--arcade-red)';
        stageDisplay.style.color = 'var(--arcade-red)';
    } else if (co2 >= 200 && co2 < 350) {
        viewport.classList.add('transitional-state');
        stageDisplay.innerText = "STAGE: 2 - CITY TRANSIT";
        stageDisplay.style.borderColor = 'var(--arcade-blue)';
        stageDisplay.style.color = 'var(--arcade-blue)';
    } else {
        viewport.classList.add('utopia-state');
        stageDisplay.innerText = "STAGE: 3 - ECO-UTOPIA";
        stageDisplay.style.borderColor = 'var(--arcade-green)';
        stageDisplay.style.color = 'var(--arcade-green)';
    }
}

function updateDashboardUI() {
    // Current displays
    document.getElementById('carbon-hp-value').innerText = state.currentCO2;
    document.getElementById('eco-xp-value').innerText = state.xp;
    
    document.getElementById('stat-carbon').innerText = state.currentCO2;
    document.getElementById('stat-xp').innerText = state.xp;
    document.getElementById('stat-streak').innerText = state.streak;
    
    // Progress Bars
    // Carbon target is 150. Above 450 is max red.
    const carbonPercentage = Math.min(100, Math.max(10, ((state.currentCO2 - 150) / 300) * 100));
    const carbonBar = document.getElementById('carbon-bar');
    carbonBar.style.width = `${carbonPercentage}%`;
    if (state.currentCO2 > 300) {
        carbonBar.className = 'progress-bar danger';
    } else {
        carbonBar.className = 'progress-bar success';
    }
    
    // XP bar resets every 500 points
    const xpPercentage = (state.xp % 500) / 5;
    document.getElementById('xp-bar').style.width = `${xpPercentage}%`;
    
    // Real-world Equivalents
    const annualCO2 = state.currentCO2 * 12;
    document.getElementById('impact-trees').innerText = Math.round(annualCO2 / 22);
    document.getElementById('impact-flights').innerText = (annualCO2 / 1000).toFixed(1);
    document.getElementById('impact-charges').innerText = Math.round(state.currentCO2 / 0.005).toLocaleString();
    
    updateCityAesthetics();
    saveState();
}

function loadState() {
    const saved = localStorage.getItem('ecopulse_save');
    if (saved) {
        state = JSON.parse(saved);
        if (state.onboarded) {
            document.getElementById('onboarding-panel').classList.add('hidden');
            document.getElementById('dashboard-panel').classList.remove('hidden');
            renderQuests();
            updateDashboardUI();
        }
    }
}

function saveState() {
    localStorage.setItem('ecopulse_save', JSON.stringify(state));
}

// --- Daily Quests System ---
function renderQuests() {
    const questList = document.getElementById('quest-list');
    questList.innerHTML = '';
    
    QUESTS.forEach(q => {
        const isCompleted = state.completedQuestsToday.includes(q.id);
        const item = document.createElement('div');
        item.className = `quest-item ${isCompleted ? 'completed' : ''}`;
        item.innerHTML = `
            <div class="quest-checkbox"></div>
            <div class="quest-details">
                <div class="quest-name">${q.name}</div>
                <div class="quest-desc" style="font-size: 16px; color: var(--text-dim);">${q.desc}</div>
                <div class="quest-reward">+${q.xp} XP | -${q.co2} kg CO2</div>
            </div>
        `;
        
        item.addEventListener('click', () => {
            if (isCompleted) {
                // Undo quest
                sfx.reset();
                state.xp = Math.max(0, state.xp - q.xp);
                state.currentCO2 = Math.min(state.baselineCO2, state.currentCO2 + q.co2);
                state.completedQuestsToday = state.completedQuestsToday.filter(id => id !== q.id);
            } else {
                // Complete quest
                const prevStage = getStage(state.currentCO2);
                sfx.success();
                state.xp += q.xp;
                state.currentCO2 = Math.max(0, parseFloat((state.currentCO2 - q.co2).toFixed(2)));
                state.completedQuestsToday.push(q.id);
                
                // Trigger Level Up sound if stage improved
                const newStage = getStage(state.currentCO2);
                if (newStage > prevStage) {
                    setTimeout(() => sfx.levelUp(), 300);
                    printTerminalLine(`CITY UPGRADED TO STAGE ${newStage}! CLEANER SKY AND GREENER SCENERY UNLOCKED!`, 'system-msg');
                }
                
                // Track streak logic
                if (state.completedQuestsToday.length === 1) {
                    state.streak += 1;
                }
            }
            renderQuests();
            updateDashboardUI();
        });
        
        questList.appendChild(item);
    });
}

function getStage(co2) {
    if (co2 >= 350) return 1;
    if (co2 >= 200) return 2;
    return 3;
}

// --- Wizard Event Handlers ---
document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        sfx.click();
        const nextStepId = e.target.getAttribute('data-next');
        document.querySelector('.wizard-step.active').classList.remove('active');
        document.getElementById(nextStepId).classList.add('active');
    });
});

document.querySelectorAll('.prev-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        sfx.click();
        const prevStepId = e.target.getAttribute('data-prev');
        document.querySelector('.wizard-step.active').classList.remove('active');
        document.getElementById(prevStepId).classList.add('active');
    });
});

document.getElementById('calculate-btn').addEventListener('click', () => {
    sfx.levelUp();
    
    // Save onboarding responses
    state.region = document.getElementById('state-select').value;
    state.electricity = parseFloat(document.getElementById('electricity-input').value) || 0;
    state.transit = document.getElementById('vehicle-select').value;
    state.distance = parseFloat(document.getElementById('distance-input').value) || 0;
    state.diet = document.getElementById('diet-select').value;
    state.shopping = parseFloat(document.getElementById('shopping-input').value) || 0;
    
    // Calculate initial carbon
    const baseline = calculateCarbon(state);
    state.baselineCO2 = baseline;
    state.currentCO2 = baseline;
    state.xp = 0;
    state.streak = 1;
    state.onboarded = true;
    state.completedQuestsToday = [];
    
    // UI Transitions
    document.getElementById('onboarding-panel').classList.add('hidden');
    document.getElementById('dashboard-panel').classList.remove('hidden');
    
    renderQuests();
    updateDashboardUI();
    
    printTerminalLine(`ALERT: CURRENT CARBON FOOTPRINT MEASURED AT ${baseline} KG CO2/MONTH.`, 'system-msg');
    printTerminalLine("ECO-SAGE: 'WE MUST GET THIS FOOTPRINT BELOW 200 KG TO SECURE A CLEAR SKY!'", 'system-msg');
});

// --- AI Eco-Sage terminal ---
const terminalOutput = document.getElementById('terminal-output');
const terminalInput = document.getElementById('terminal-input');

function printTerminalLine(text, className = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.innerText = text;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const cmd = terminalInput.value.trim();
        if (!cmd) return;
        
        sfx.click();
        printTerminalLine(`> ${cmd}`, 'user-input');
        terminalInput.value = '';
        
        setTimeout(() => processCommand(cmd.toLowerCase()), 100);
    }
});

function processCommand(cmd) {
    if (cmd === 'help') {
        printTerminalLine("AVAILABLE COMMANDS:", 'system-msg');
        printTerminalLine("  help     - SHOW THIS MENU");
        printTerminalLine("  status   - VIEW DETAILED CARBON REPORT");
        printTerminalLine("  energy   - TIPS FOR REDUCING ELECTRICITY FOOTPRINT");
        printTerminalLine("  transit  - TIPS FOR GREENER TRAVEL");
        printTerminalLine("  diet     - FOOD IMPACT ANALYSIS");
        printTerminalLine("  clear    - CLEAR SCREEN");
    } else if (cmd === 'status') {
        const elec = state.electricity * EMISSION_FACTORS.electricity[state.region];
        const trans = state.distance * 30 * EMISSION_FACTORS.transport[state.transit];
        const food = EMISSION_FACTORS.diet[state.diet];
        const shop = state.shopping * EMISSION_FACTORS.shopping.clothing;
        
        printTerminalLine("--- CARBON INVENTORY ---", 'system-msg');
        printTerminalLine(`POWER GRID: ${state.region.toUpperCase()} (${EMISSION_FACTORS.electricity[state.region]} kg/kWh)`);
        printTerminalLine(`* ENERGY EMISSIONS: ${Math.round(elec)} kg CO2`);
        printTerminalLine(`* TRANSIT EMISSIONS: ${Math.round(trans)} kg CO2`);
        printTerminalLine(`* DIET EMISSIONS: ${Math.round(food)} kg CO2`);
        printTerminalLine(`* CONSUMPTION EMISSIONS: ${Math.round(shop)} kg CO2`);
        printTerminalLine(`TOTAL ACTIVE FOOTPRINT: ${state.currentCO2} kg CO2/month`);
    } else if (cmd === 'energy') {
        printTerminalLine("ECO-SAGE ADVICE: ENERGY CODES", 'system-msg');
        printTerminalLine("1. UNPLUG STANDBY APPLIANCES. CONSUMES UP TO 10% OF BILLS.");
        printTerminalLine("2. SWITCH TO BLDC CEILING FANS AND LED LIGHTS.");
        printTerminalLine("3. AC CODES: RUN TEMPERATURE AT 24C OR ABOVE FOR 6% SAVINGS PER DEGREE.");
    } else if (cmd === 'transit') {
        printTerminalLine("ECO-SAGE ADVICE: TRAVEL CODES", 'system-msg');
        printTerminalLine("1. AVOID SINGLE OCCUPANCY PETROL TRIPS.");
        printTerminalLine("2. METRO AND ELECTRIC BUSES RUN ON SHARD ECO-RESOURCES.");
        printTerminalLine("3. CARPOOLING CUTS EMISSIONS BY 50-75% INSTANTLY.");
    } else if (cmd === 'diet') {
        printTerminalLine("ECO-SAGE ADVICE: FOOD CODES", 'system-msg');
        printTerminalLine("1. MEAT PRODUCTION PRODUCES 4X THE CARBON EMISSIONS OF VEGETARIAN DIETS.");
        printTerminalLine("2. CHOOSE LOCALLY GROWN CROPS TO REDUCE MILEAGE EMISSIONS.");
        printTerminalLine("3. COMPOST ORGANIC REMAINS TO AVOID LANDFILL METHANE BURPS.");
    } else if (cmd === 'clear') {
        terminalOutput.innerHTML = '';
    } else if (cmd.includes('reduce') || cmd.includes('how') || cmd.includes('carbon') || cmd.includes('help')) {
        // Intelligent advisor response helper
        const highestSource = getHighestEmissionsSource();
        printTerminalLine(`ECO-SAGE ANALYZES... YOUR HIGHEST EMISSIONS STEM FROM ${highestSource.toUpperCase()}.`, 'system-msg');
        if (highestSource === 'energy') {
            printTerminalLine("ECO-SAGE RECOMENDS: SET AIR CONDITIONING TO 24C, UNPLUG CHARGERS, AND LOG THE 'STANDBY VAMPIRE' QUEST!", 'system-msg');
        } else if (highestSource === 'transit') {
            printTerminalLine("ECO-SAGE RECOMENDS: CONSIDER BIKE POOLING, TAKING THE METRO ON SHIFTS, AND COMPLETING THE 'GREEN VOYAGER' QUEST!", 'system-msg');
        } else {
            printTerminalLine("ECO-SAGE RECOMENDS: EAT MEAT-FREE ON MONDAYS, CHOOSE LOCAL FOODS, AND INJECT THE 'MEATLESS COMBATANT' REWARD!", 'system-msg');
        }
    } else {
        printTerminalLine("SAGE CHIRPS: COMMAND NOT FOUND. TYPE 'help' FOR KEYWORDS OR ASK A DIRECT QUESTION.", 'system-msg');
    }
}

function getHighestEmissionsSource() {
    const elec = state.electricity * EMISSION_FACTORS.electricity[state.region];
    const trans = state.distance * 30 * EMISSION_FACTORS.transport[state.transit];
    const food = EMISSION_FACTORS.diet[state.diet];
    
    if (elec >= trans && elec >= food) return 'energy';
    if (trans >= elec && trans >= food) return 'transit';
    return 'diet';
}

// --- Footer Control Panel ---
document.getElementById('sfx-toggle').addEventListener('click', (e) => {
    sfxEnabled = !sfxEnabled;
    e.target.innerText = sfxEnabled ? "🔊 SFX ON" : "🔇 SFX OFF";
    sfx.click();
});

document.getElementById('reset-game-btn').addEventListener('click', () => {
    sfx.reset();
    if (confirm("WARNING: DO YOU WISH TO RESET YOUR PROGRESS? this will restore the industrial smog!")) {
        localStorage.removeItem('ecopulse_save');
        state.onboarded = false;
        
        document.getElementById('onboarding-panel').classList.remove('hidden');
        document.getElementById('dashboard-panel').classList.add('hidden');
        
        // Reset inputs
        document.getElementById('electricity-input').value = 250;
        document.getElementById('distance-input').value = 20;
        document.getElementById('shopping-input').value = 3;
        document.getElementById('state-select').selectedIndex = 0;
        document.getElementById('vehicle-select').selectedIndex = 0;
        document.getElementById('diet-select').selectedIndex = 0;
        
        document.querySelector('.wizard-step.active').classList.remove('active');
        document.getElementById('step-1').classList.add('active');
        
        const viewport = document.getElementById('city-viewport');
        viewport.className = 'city-viewport polluted-state';
        document.getElementById('stage-display').innerText = "STAGE: 1 - INDUSTRIAL WASTELAND";
        
        // Reset terminal
        terminalOutput.innerHTML = `
            <div class="terminal-line system-msg">ECO-SAGE v1.0 INITIALIZED.</div>
            <div class="terminal-line system-msg">TYPE "help" TO VIEW CODES OR ASK QUESTIONS ABOUT DECREASING EMISSIONS.</div>
        `;
    }
});

// Load progress on boot
window.addEventListener('load', () => {
    loadState();
});
