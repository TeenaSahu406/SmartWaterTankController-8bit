class SmartWaterTank {
    constructor() {
        this.waterLevel = 25;
        this.motorStatus = false;
        this.buzzerStatus = false;
        this.systemRunning = false;
        this.currentInstruction = 0;
        this.timedCycle = false;
        this.cycleCompleted = false;
        this.tankFullReached = false;
        this.cycleTime = 19;
        this.timeRemaining = 19;
        
        this.registers = {
            R0: 0,  // Current water level
            R1: 0,  // Sensor data
            R2: 0,  // Motor status
            R3: 0,  // Buzzer status
            R4: 0,  // Timer
            R5: 0   // Flags
        };
        
        this.instructions = [
            { code: "IN R1, 0x80", comment: "// Read sensors", type: "INPUT" },
            { code: "CMP R1, 0x01", comment: "// Compare with LOW", type: "COMPARE" },
            { code: "JC MOTOR_ON", comment: "// If less, turn motor ON", type: "JUMP" },
            { code: "CMP R1, 0x03", comment: "// Compare with FULL", type: "COMPARE" },
            { code: "JC MOTOR_OFF", comment: "// If greater, turn motor OFF", type: "JUMP" },
            { code: "JMP START", comment: "// Repeat", type: "JUMP" },
            { code: "MOTOR_ON:", comment: "", type: "LABEL" },
            { code: "OUT 0x81, 0x01", comment: "// Motor ON", type: "OUTPUT" },
            { code: "JMP START", comment: "", type: "JUMP" },
            { code: "MOTOR_OFF:", comment: "", type: "LABEL" },
            { code: "OUT 0x81, 0x00", comment: "// Motor OFF", type: "OUTPUT" },
            { code: "OUT 0x82, 0x01", comment: "// BUZZER ON - Cycle Complete!", type: "OUTPUT" }
        ];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateDisplay();
    }

    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startSystem());
        document.getElementById('addWaterBtn').addEventListener('click', () => this.addWater());
        document.getElementById('useWaterBtn').addEventListener('click', () => this.useWater());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetSystem());
        document.getElementById('cycleBtn').addEventListener('click', () => this.startTimedCycle());
    }

    updateSensors() {
        const levels = [25, 50, 75, 100];
        let sensorData = 0;
        
        for (let i = 0; i < levels.length; i++) {
            if (this.waterLevel >= levels[i]) {
                sensorData = i;
            }
        }
        
        // Tank full detection
        if (sensorData >= 3 && !this.tankFullReached) {
            this.tankFullReached = true;
        }
        
        this.registers.R1 = sensorData;
        this.registers.R0 = this.waterLevel;
        return sensorData;
    }

    updateMotorStatus(status) {
        this.motorStatus = status;
        this.registers.R2 = status ? 1 : 0;
        
        const motorElement = document.getElementById('motorStatus');
        motorElement.textContent = `MOTOR: ${status ? 'ON' : 'OFF'}`;
        
        if (status) {
            motorElement.classList.add('active');
        } else {
            motorElement.classList.remove('active');
        }
    }

    updateBuzzerStatus(status) {
        this.buzzerStatus = status;
        this.registers.R3 = status ? 1 : 0;
        
        const buzzerElement = document.getElementById('buzzerStatus');
        buzzerElement.textContent = `BUZZER: ${status ? 'ON' : 'OFF'}`;
        
        if (status) {
            buzzerElement.classList.add('active', 'warning');
        } else {
            buzzerElement.classList.remove('active', 'warning');
        }
    }

    updateTimerDisplay() {
        const timerElement = document.getElementById('timerDisplay');
        if (this.timedCycle && !this.cycleCompleted) {
            timerElement.textContent = `⏰ ${this.timeRemaining} SECONDS REMAINING`;
            timerElement.style.display = 'block';
        } else {
            timerElement.style.display = 'none';
        }
    }

    executeStep() {
        if (!this.systemRunning) return;
        
        if (this.currentInstruction >= this.instructions.length) {
            this.currentInstruction = 2;
        }

        const instruction = this.instructions[this.currentInstruction];
        this.displayCode(instruction.code, instruction.comment, this.currentInstruction);
        
        switch(instruction.type) {
            case 'INPUT':
                this.updateSensors();
                break;
            case 'COMPARE':
                const sensorData = this.registers.R1;
                
                if (instruction.code.includes('LOW') && sensorData < 1 && !this.tankFullReached && this.timeRemaining > 0) {
                    this.updateMotorStatus(true);
                }
                else if (instruction.code.includes('FULL') && sensorData >= 3) {
                    this.updateMotorStatus(false);
                    this.tankFullReached = true;
                }
                break;
            case 'OUTPUT':
                if (instruction.code.includes('0x01')) {
                    if (instruction.code.includes('Motor')) {
                        this.updateMotorStatus(true);
                    } else if (instruction.code.includes('Buzzer')) {
                        this.updateBuzzerStatus(true);
                    }
                } else if (instruction.code.includes('0x00')) {
                    if (instruction.code.includes('Motor')) {
                        this.updateMotorStatus(false);
                    }
                }
                break;
        }

        this.updateRegistersDisplay();
        this.currentInstruction++;
    }

    displayCode(currentCode, comment, lineNumber) {
        const codeDisplay = document.getElementById('codeDisplay');
        codeDisplay.innerHTML = '';
        
        this.instructions.forEach((inst, index) => {
            const line = document.createElement('div');
            line.className = `code-line ${index === lineNumber ? 'active' : ''}`;
            line.innerHTML = `${inst.code} ${inst.comment}`;
            codeDisplay.appendChild(line);
        });
    }

    updateRegistersDisplay() {
        Object.keys(this.registers).forEach(reg => {
            const element = document.getElementById(`reg${reg}`);
            if (element) {
                element.textContent = this.registers[reg];
                element.classList.add('pulse');
                setTimeout(() => element.classList.remove('pulse'), 300);
            }
        });
    }

    updateDisplay() {
        const sensorData = this.updateSensors();
        const statusElement = document.getElementById('statusText');
        statusElement.textContent = `Water Level: ${this.waterLevel}% | Motor: ${this.motorStatus ? 'ON' : 'OFF'} | Sensors: ${sensorData}`;
        
        this.updateTimerDisplay();
    }

    changeWater(amount) {
        if (this.cycleCompleted) return;
        
        this.waterLevel = Math.max(0, Math.min(100, this.waterLevel + amount));
        
        if (this.waterLevel < 75 && this.tankFullReached) {
            this.tankFullReached = false;
        }
        
        this.updateDisplay();
    }

    // Control Functions
    startSystem() {
        if (this.cycleCompleted) return;
        
        this.systemRunning = true;
        this.currentInstruction = 0;
        
        if (this.executionInterval) clearInterval(this.executionInterval);
        this.executionInterval = setInterval(() => {
            this.executeStep();
        }, 1500);
    }

    addWater() {
        if (!this.cycleCompleted) {
            this.changeWater(10);
        }
    }

    useWater() {
        if (!this.cycleCompleted) {
            this.changeWater(-10);
        }
    }

    resetSystem() {
        this.systemRunning = false;
        this.timedCycle = false;
        this.cycleCompleted = false;
        this.tankFullReached = false;
        this.waterLevel = 25;
        this.timeRemaining = 19;
        this.updateMotorStatus(false);
        this.updateBuzzerStatus(false);
        this.currentInstruction = 0;
        this.updateDisplay();
        
        if (this.executionInterval) {
            clearInterval(this.executionInterval);
            this.executionInterval = null;
        }
        if (this.timedCycleInterval) {
            clearInterval(this.timedCycleInterval);
            this.timedCycleInterval = null;
        }
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
        
        document.getElementById('cycleBtn').classList.remove('demo-complete');
        document.getElementById('codeDisplay').innerHTML = '<div class="code-line">// Instructions will appear here during execution...</div>';
    }

    // 19-Second Timed Cycle Function
    startTimedCycle() {
        this.resetSystem();
        this.startSystem();
        this.timedCycle = true;
        this.timeRemaining = 19;
        
        // Optimized water filling cycle (every 1 second)
        this.timedCycleInterval = setInterval(() => {
            this.timedCycleWaterChange();
        }, 1000);
        
        // Countdown timer (every 1 second)
        this.countdownInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.timeRemaining <= 0) {
                this.completeTimedCycle();
            }
        }, 1000);
    }

    timedCycleWaterChange() {
        if (!this.timedCycle || this.cycleCompleted) return;
        
        const sensorData = this.updateSensors();
        
        // Optimized filling for 19-second cycle
        if (this.motorStatus && !this.tankFullReached && this.timeRemaining > 0) {
            // Faster filling to reach 100% in 19 seconds
            this.waterLevel = Math.min(100, this.waterLevel + 15);
        } else if (!this.motorStatus && !this.tankFullReached && sensorData < 1 && this.timeRemaining > 0) {
            this.updateMotorStatus(true);
        }
        
        // Ensure tank reaches full
        if (sensorData >= 3) {
            this.tankFullReached = true;
            this.updateMotorStatus(false);
        }
        
        this.updateDisplay();
    }

    completeTimedCycle() {
        this.cycleCompleted = true;
        this.timedCycle = false;
        this.systemRunning = false;
        this.updateMotorStatus(false);
        this.updateBuzzerStatus(true);
        
        // Ensure tank is 100% full
        this.waterLevel = 100;
        this.tankFullReached = true;
        
        // Stop all intervals
        if (this.executionInterval) {
            clearInterval(this.executionInterval);
            this.executionInterval = null;
        }
        if (this.timedCycleInterval) {
            clearInterval(this.timedCycleInterval);
            this.timedCycleInterval = null;
        }
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
        
        document.getElementById('cycleBtn').classList.add('demo-complete');
        
        // Auto turn off buzzer after 3 seconds
        setTimeout(() => {
            this.updateBuzzerStatus(false);
        }, 3000);
        
        this.updateDisplay();
    }
}

// Initialize the application
let tankSystem;
document.addEventListener('DOMContentLoaded', function() {
    tankSystem = new SmartWaterTank();
});