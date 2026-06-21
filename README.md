# 🎮 EcoPulse: 8-Bit Retro Carbon Dashboard

EcoPulse is a gamified, interactive, and hyper-localized **Carbon Footprint Awareness Platform** built in an 8-bit retro arcade aesthetic. 

This project was built for the **Google Developers "Build with AI" Prompt Wars Challenge 3: Carbon Footprint Awareness Platform**.

---

## 🕹️ The Concept: "Restore the City!"
Rather than showing users a boring spreadsheet of carbon footprint metrics, EcoPulse represents their footprint visually as a **dynamic virtual city**. 
* **Stage 1 - Industrial Decay (Carbon HP >= 350 kg):** The starting state for high footprint users. Features dark, smoggy gray skies, smoking industrial chimneys, traffic gridlocks, and litter.
* **Stage 2 - City Transit (Carbon HP 200–350 kg):** A transitioning state. The sky starts clearing, EV vehicles mix with gas vehicles, and basic parks and solar roofs begin appearing.
* **Stage 3 - Eco-Utopia (Carbon HP < 200 kg):** The final goal. Lush green landscapes, clear blue skies with happy clouds, solar panels, active wind turbines, electric public transport, and clean streets.

Users complete **Daily Quests** (such as eating meatless meals, walking instead of driving, or unplugging standby appliances) to reduce their Carbon HP, gain Eco XP, increase their daily streak, and restore the virtual city to a green utopia.

---

## 🚀 Key Features

### 1. Hyper-Localized Onboarding & Calculations (Scope 1, 2, & 3)
* **Energy (Scope 2):** Uses India state-specific grid emission factors (e.g., Delhi's coal-heavy grid vs. Himachal Pradesh's hydro-dominant grid) to map electricity usage.
* **Transit (Scope 1 & 3):** Commute distances mapped to vehicle types (petrol cars, diesel cars, EVs, public transport, and bicycles).
* **Diet (Scope 3):** Weekly dietary footprints (meat-heavy, vegetarian, vegan).
* **Shopping (Scope 3):** Monthly consumption impacts of buying clothing and new electronics.

### 2. Tangible Comparisons (Contextualization)
Translates abstract carbon metrics into tangible metrics users can relate to:
* 🌳 **Trees Needed/Year:** Annual CO2 footprint divided by average mature tree absorption (22 kg CO2/year).
* ✈️ **NY to London Flights:** Annual CO2 footprint relative to transatlantic round-trips (1,000 kg CO2/flight).
* 📱 **Smartphone Charges:** Monthly CO2 footprint converted to phone charge equivalents (0.005 kg CO2/charge).

### 3. Integrated Eco-Sage AI (Local Terminal Simulator)
A CLI-styled retro terminal where users can interact with an "Eco-Sage" helper. Users can type commands like `help`, `status`, `energy`, `transit`, `diet`, or ask direct questions to get tailored advice on lowering their carbon footprint based on their active statistics.

### 4. Custom 8-Bit Design & Audio
* **Aesthetics:** Styled as a physical retro arcade machine cabinet with micro-animations, scanlines, and a CRT screen curve effect.
* **Audio Synthesis:** All sound effects (clicks, quest success, game resets, and level-ups) are synthesized programmatically using the browser's native **Web Audio API** (zero loading lag, zero external assets).

---

## 🧬 GenAI vs. Human Design

| Aspect | Handled By | Details |
| :--- | :--- | :--- |
| **UX & Mechanics** | Human | Concept design, gamification, and layout structure. |
| **Logic & Formulas** | Human | Math equations for carbon footprint, tree absorption rates, and state grid coefficients. |
| **Background Art** | GenAI | Generated three 8-bit retro pixel backgrounds (polluted, transitional, utopia) using AI text-to-image tools. |
| **Code Generation** | GenAI | Prompt-driven development of structural tags, CSS details (e.g., scanline filters, double pixel shadows), and Web Audio sound frequencies via **Google Antigravity**. |

---

## 📊 Carbon Math Engine Values

The platform uses the following coefficients for calculations:
* **Grid Factors (kg CO2/kWh):** Delhi: `0.82` | Maharashtra: `0.75` | Tamil Nadu: `0.62` | Himachal Pradesh: `0.10`
* **Transport (kg CO2/km):** Petrol Car: `0.18` | Diesel Car: `0.17` | EV: `0.05` | Public Metro/Bus: `0.04` | Bicycle: `0.00`
* **Diet (kg CO2/mo):** Meat-heavy: `250` | Vegetarian: `120` | Vegan: `60`
* **Shopping (kg CO2/item):** Clothing/Tech: `10` / `80`

---

## 🛠️ How to Play Locally
1. Clone this repository or download the files.
2. Double-click `index.html` to open it directly in your web browser.
3. Complete the onboarding questionnaire to find your starting carbon footprint.
4. Interact with the Quest Log and check off daily tasks to clean up your city!
5. Use the Eco-Sage AI terminal to learn more tips.
