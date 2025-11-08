# Smart Water Tank Controller - 8-bit Processor Simulation

## 📋 Project Overview
A **web-based simulation** of an embedded control system using an **8-bit processor architecture** to manage water tank operations. Demonstrates core Computer Organization concepts through real-time control logic.

## 🎯 Objectives
- Simulate 8-bit processor operation in control systems
- Implement machine-level instruction execution
- Demonstrate hardware-software interfacing
- Visualize data flow and register operations

## 🏗️ System Architecture

### Processor Components
- **ALU**: Handles comparisons and arithmetic operations
- **Control Unit**: Manages instruction execution flow
- **Registers (R0-R5)**: Temporary storage and status flags

### Register Map
| Register | Purpose |
|----------|---------|
| R0 | Current Water Level |
| R1 | Sensor Data |
| R2 | Motor Status |
| R3 | Buzzer Status |
| R4 | Timer |
| R5 | Status Flags |

## 🔧 Instruction Set
```assembly
IN R1, 0x80    ; Read sensors
CMP R1, 0x01   ; Compare with LOW level
JC MOTOR_ON    ; Jump if water low
CMP R1, 0x03   ; Compare with FULL level  
JC MOTOR_OFF   ; Jump if water full
OUT 0x81, 0x01 ; Motor ON
OUT 0x81, 0x00 ; Motor OFF
```

## 🔌 I/O Mapping
- **Input Port 0x80**: Water level sensors
- **Output Port 0x81**: Motor control
- **Output Port 0x82**: Buzzer control

## 📊 Control Algorithm
1. **Read** sensor data continuously
2. **Compare** with threshold values
3. **Activate** motor if water level low
4. **Deactivate** motor if tank full
5. **Signal** completion with buzzer

## 🎓 COA Concepts Demonstrated
- Von Neumann Architecture
- Instruction Execution Cycle
- Register Transfer Operations
- Memory-Mapped I/O
- Interrupt Handling (Polling)
- Control Unit Operation

## 🛠️ Implementation
- **Frontend**: HTML5, CSS3, JavaScript
- **Processor**: Custom 8-bit emulator
- **Visualization**: Real-time register updates
- **Control Logic**: Automated decision making

## 📈 Learning Outcomes
- Understanding processor organization
- Instruction set architecture design
- I/O interfacing techniques
- Real-time control systems
- Embedded system programming

**Tools**: VS Code, Git, GitHub  
**Technologies**: Pure HTML/CSS/JavaScript  
**Academic Focus**: Computer Organization & Architecture

*This project bridges theoretical concepts with practical implementation of embedded control systems.*