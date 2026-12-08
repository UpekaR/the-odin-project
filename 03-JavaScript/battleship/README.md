# FleetCommand. ⚓

Think. Strike. Conquer.

Because sinking ships is more satisfying than sinking deadlines. 😂

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest)
![Tests](https://img.shields.io/badge/Tests-128%2F128-success?style=flat-square)
![Coverage](https://img.shields.io/badge/Statement%20Coverage-90.35%25-success?style=flat-square)
![Extra Credit](https://img.shields.io/badge/Extra%20Credit-Completed-blue?style=flat-square)

## About

FleetCommand is an interactive naval strategy game built
from scratch using vanilla JavaScript and modular
object-oriented programming.

The project explores Test-Driven Development (TDD),
game-state management, intelligent computer opponents
and interactive user interfaces.

Built as the final JavaScript project of The Odin Project.

## Live Demo

[Play FleetCommand.](https://upekar.github.io/the-odin-project/03-JavaScript/battleship/)

## What I Built

### The Fleet

| Ship       | Length | Hits to Sink |
| ---------- | -----: | -----------: |
| Carrier    |      5 |            5 |
| Battleship |      4 |            4 |
| Cruiser    |      3 |            3 |
| Submarine  |      3 |            3 |
| Destroyer  |      2 |            2 |
| **Total**  | **17** |       **17** |

### Game Modes

| Mode              | Description                                   |
| ----------------- | --------------------------------------------- |
| Single Player     | Battle against the computer                   |
| Local Multiplayer | Two players sharing one device                |
| Easy              | Random computer attacks                       |
| Medium            | Adjacent targeting after successful hits      |
| Hard              | Checkerboard search and directional targeting |

### Game Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Configuration
    Configuration --> Placement
    Placement --> Battle: Fleet ready
    Battle --> Battle: Alternate turns
    Battle --> Finished: Fleet destroyed
    Finished --> Configuration: New mission
```

### Application Architecture

```mermaid
flowchart TD
    A[index.js] --> B[GameController]
    A --> C[DOMController]
    A --> D[SoundController]

    B --> E[Player]
    B --> F[ComputerAI]

    E --> G[Gameboard]
    G --> H[Ship]

    C --> I[Interactive Interface]
    D --> J[Web Audio API]

    K[Jest Test Suites] --> B
    K --> E
    K --> F
    K --> G
    K --> H
```

### Core Modules

| Module          | Responsibility                                |
| --------------- | --------------------------------------------- |
| Ship            | Damage and sinking logic                      |
| Gameboard       | Placement, attacks and fleet management       |
| Player          | Player information and attack statistics      |
| ComputerAI      | Computer attack strategies                    |
| GameController  | Game rules, turns and victory detection       |
| DOMController   | Interface rendering and visual feedback       |
| SoundController | Synthesized game sound effects                |
| index.js        | Application initialization and event handling |

## Computer Intelligence

```mermaid
flowchart TD
    A[Computer Turn] --> B{Difficulty}
    B -->|Easy| C[Random Legal Attack]
    B -->|Medium| D{Unresolved Hits?}
    B -->|Hard| E{Directional Targets?}

    D -->|Yes| F[Adjacent Targeting]
    D -->|No| C

    E -->|Yes| G[Directional Attack]
    E -->|No| H{Adjacent Targets?}

    H -->|Yes| F
    H -->|No| I[Checkerboard Search]

    I -->|No candidates| C

    C --> J[Execute Attack]
    F --> J
    G --> J
    I --> J
```

The computer selects legal, previously unused coordinates
without inspecting hidden ship locations when choosing attacks.

## Interactive Features

| Feature                         | Status    |
| ------------------------------- | --------- |
| Interactive 10 × 10 gameboards  | Completed |
| Manual fleet placement          | Completed |
| Random fleet placement          | Completed |
| Ship rotation                   | Completed |
| Placement previews              | Completed |
| Overlap and boundary validation | Completed |
| Three difficulty levels         | Completed |
| Turn-based gameplay             | Completed |
| Live battle statistics          | Completed |
| Battle history                  | Completed |
| Victory and defeat screens      | Completed |
| Sound effects                   | Completed |
| Volume and mute controls        | Completed |
| Responsive interface            | Completed |
| Game reset                      | Completed |

## Extra Credit

- [x] Drag-and-drop ship placement
- [x] Local two-player gameplay
- [x] Pass-device privacy screen
- [x] Intelligent adjacent targeting

Desktop users can drag ships onto the board.
Mobile users can select ships and tap their destinations.

### Multiplayer Privacy

```mermaid
sequenceDiagram
    participant P1 as Player One
    participant G as Game Controller
    participant P2 as Player Two

    P1->>G: Execute attack
    G->>G: Process attack
    G->>G: Hide battlefield
    G-->>P2: Pass-device screen
    P2->>G: Confirm readiness
    G-->>P2: Reveal player perspective
    P2->>G: Execute attack
```

Privacy screens prevent accidental fleet visibility
during casual local multiplayer gameplay.

## Test-Driven Development

```mermaid
flowchart LR
    A[RED: Write Failing Test] --> B[GREEN: Make Test Pass]
    B --> C[REFACTOR: Improve Code]
    C --> A

    style A fill:#a83f42,color:#ffffff
    style B fill:#26865b,color:#ffffff
    style C fill:#426d89,color:#ffffff
```

Game logic is separated from DOM manipulation,
allowing core functionality to be tested independently.

## Automated Testing

| Test Suite     |      Passed |
| -------------- | ----------: |
| Ship           |       14/14 |
| Gameboard      |       35/35 |
| Player         |       12/12 |
| ComputerAI     |       21/21 |
| GameController |       46/46 |
| **Total**      | **128/128** |

```mermaid
pie showData
    title Automated Test Distribution
    "Ship" : 14
    "Gameboard" : 35
    "Player" : 12
    "ComputerAI" : 21
    "GameController" : 46
```

### Test Results

```text
Test Suites: 5 passed, 5 total
Tests:       128 passed, 128 total
Snapshots:   0 total
```

### Code Coverage

| Metric     | Coverage |
| ---------- | -------: |
| Statements |   90.35% |
| Branches   |   84.53% |
| Functions  |   95.65% |
| Lines      |   90.07% |

Coverage measures the five core game-logic modules.
Browser rendering and audio are outside the Jest coverage scope.

### Edge Cases Covered

- Invalid ship lengths
- Overlapping ships
- Out-of-bound placements
- Invalid attack coordinates
- Repeated attacks
- Incomplete fleets
- Independent player boards
- Invalid game modes
- Computer turn restrictions
- Exhausted attack coordinates
- Attacks after victory
- Game reset and state preservation

## Sound Design

All sound effects are generated using the Web Audio API.

| Event                 | Audio Feedback          |
| --------------------- | ----------------------- |
| Interface interaction | Short electronic tone   |
| Ship placement        | Confirmation tone       |
| Rotation              | Directional tone        |
| Miss                  | Water-like noise        |
| Hit                   | Impact sound            |
| Sunk                  | Low-frequency explosion |
| Battle start          | Ascending tones         |
| Victory               | Celebration sequence    |
| Defeat                | Descending tones        |

No external audio files required.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Object-Oriented Programming
- JavaScript Modules
- DOM Manipulation
- CSS Grid & Flexbox
- Drag and Drop API
- Web Audio API
- Node.js
- npm
- Jest
- Babel
- Mermaid Diagrams
- Git & GitHub
- GitHub Pages

## Project Structure

```text
battleship/
├── src/
│   ├── Ship.js
│   ├── Gameboard.js
│   ├── Player.js
│   ├── ComputerAI.js
│   ├── GameController.js
│   ├── DOMController.js
│   ├── SoundController.js
│   └── index.js
├── tests/
│   ├── Ship.test.js
│   ├── Gameboard.test.js
│   ├── Player.test.js
│   ├── ComputerAI.test.js
│   └── GameController.test.js
├── index.html
├── style.css
├── package.json
├── package-lock.json
├── babel.config.cjs
├── jest.config.cjs
├── .gitignore
└── README.md
```

## Getting Started

### Play Locally

Open index.html using VS Code Live Server.

### Install Development Dependencies

```bash
npm install
```

### Run Automated Tests

```bash
npm test -- --runInBand
```

### Generate Coverage Report

```bash
npm run test:coverage -- --runInBand
```

The website uses native JavaScript modules and requires
no production dependencies, API keys or bundling.

## What I Learned

| Concept                  | Application                                      |
| ------------------------ | ------------------------------------------------ |
| TDD                      | Developing functionality through automated tests |
| OOP                      | Organizing game entities into classes            |
| Separation of concerns   | Isolating logic from presentation                |
| State management         | Managing game phases and player turns            |
| Heuristic algorithms     | Building intelligent computer opponents          |
| Event-driven programming | Processing player interactions                   |
| Drag and drop            | Interactive fleet placement                      |
| Web Audio API            | Generating sound effects programmatically        |
| Code coverage            | Identifying untested logic                       |
| Modular architecture     | Connecting independent application components    |

## My Reflection

Started with a tiny Ship class.
Ended up commanding an entire naval fleet. 😂

This project brought together everything I learned throughout
the JavaScript curriculum, from object-oriented programming
and algorithms to testing and interactive application design.

128 passing tests later, the JavaScript chapter is complete.

## Learning Resource

[The Odin Project — Battleship](https://www.theodinproject.com/lessons/node-path-javascript-battleship)

## Author

**Upeka Rathnayaka**

[GitHub Profile](https://github.com/UpekaR)

---

Stay afloat. Think strategically. Keep conquering. ⚓
