# KnightQuest. ♞

Every move matters.

64 squares. Countless possibilities. One shortest route.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Algorithm](https://img.shields.io/badge/Algorithm-BFS-blue?style=flat-square)
![Tests](https://img.shields.io/badge/Test%20Cases-28-success?style=flat-square)
![Paths](https://img.shields.io/badge/Path%20Verification-4096-orange?style=flat-square)

## About

KnightQuest is an interactive shortest-path visualizer
that explores how a knight moves across a chessboard
using Breadth-First Search (BFS).

Built from scratch as part of The Odin Project's
JavaScript curriculum.

## Live Demo

[Explore KnightQuest.](https://upekar.github.io/the-odin-project/03-JavaScript/knight-travails/)

## What I Built

### Chessboard as a Graph

| Property                  | Value                |
| ------------------------- | -------------------- |
| Board dimensions          | 8 × 8                |
| Vertices                  | 64                   |
| Undirected edges          | 168                  |
| Possible moves per square | 2–8                  |
| Ordered start/end pairs   | 4,096                |
| Maximum shortest distance | 6 moves              |
| Graph representation      | Implicit graph       |
| Search algorithm          | Breadth-First Search |

### Knight Movement

```mermaid
graph TD
    A["Knight [3,3]"] --> B["[5,4]"]
    A --> C["[4,5]"]
    A --> D["[2,5]"]
    A --> E["[1,4]"]
    A --> F["[1,2]"]
    A --> G["[2,1]"]
    A --> H["[4,1]"]
    A --> I["[5,2]"]

    style A fill:#e7bc70,color:#101827
```

The knight moves two squares in one direction
and one square perpendicular to it.

### Breadth-First Search

```mermaid
flowchart TD
    A[Starting Position] --> B[Initialize Queue]
    B --> C[Mark Starting Square as Visited]
    C --> D[Dequeue Next Path]
    D --> E{Destination Reached?}
    E -->|Yes| F[Return Shortest Path]
    E -->|No| G[Generate Legal Moves]
    G --> H[Filter Visited Squares]
    H --> I[Mark and Enqueue New Paths]
    I --> D

    style F fill:#4a937e,color:#ffffff
```

### BFS vs DFS

| Feature                 | BFS                        | DFS              |
| ----------------------- | -------------------------- | ---------------- |
| Data structure          | Queue                      | Stack            |
| Exploration             | Level by level             | Branch by branch |
| Shortest path guarantee | Yes, for unweighted graphs | No               |
| Cycle prevention        | Visited Set                | Visited Set      |
| Used in KnightQuest     | Yes                        | No               |

### Example Shortest Path

From `[0,0]` to `[7,7]`:

```mermaid
graph LR
    A["[0,0]"] --> B["[2,1]"]
    B --> C["[4,2]"]
    C --> D["[6,3]"]
    D --> E["[7,5]"]
    E --> F["[5,6]"]
    F --> G["[7,7]"]

    style A fill:#e7bc70,color:#101827
    style G fill:#4a937e,color:#ffffff
```

**Minimum moves: 6**

Multiple shortest paths may exist.
Any valid minimum-length route is correct.

### Core Functions

| Function           | Responsibility                       |
| ------------------ | ------------------------------------ |
| isValidPosition()  | Validate board coordinates           |
| getValidMoves()    | Generate legal knight movements      |
| positionKey()      | Create unique square identifiers     |
| knightMoves()      | Return the shortest path             |
| traceKnightMoves() | Return path and BFS exploration data |
| printPath()        | Display the route in the console     |

## Interactive Visualizer

| Feature                | Description                                  |
| ---------------------- | -------------------------------------------- |
| Interactive chessboard | Select any starting and destination square   |
| Shortest-path finder   | Calculate the minimum-move route             |
| Animated knight        | Travel through the calculated path           |
| SVG path visualization | Connect visited route positions              |
| BFS exploration        | Visualize processed squares and search depth |
| Legal move preview     | Highlight possible knight movements          |
| Playback controls      | Play, pause, restart and step through moves  |
| Speed control          | Adjust animation speed                       |
| Random positions       | Generate new routes                          |
| Challenge mode         | Predict the minimum number of moves          |
| Challenge statistics   | Track accuracy and attempts                  |
| Performance metrics    | Measure execution time and explored squares  |
| Search history         | Store recent searches during the session     |
| Responsive design      | Desktop and mobile layouts                   |

### Application Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[script.js]
    B --> C[knightMoves.js]

    C --> D[Coordinate Validation]
    C --> E[Legal Move Generation]
    C --> F[BFS Algorithm]
    F --> G[Queue]
    F --> H[Visited Set]
    F --> I[Shortest Path]
    F --> J[Exploration Trace]

    B --> K[Chessboard Rendering]
    B --> L[SVG Path Animation]
    B --> M[Challenge Mode]
    B --> N[Statistics and History]

    O[test.js] --> C
    P[main.js] --> C
```

### Challenge Mode

```mermaid
flowchart LR
    A[Random Positions] --> B[Predict Minimum Moves]
    B --> C[Submit Guess]
    C --> D[BFS Verification]
    D --> E[Update Score]
    E --> F[Reveal and Animate Route]
```

## Automated Testing

| Category                              | Test Cases |
| ------------------------------------- | ---------: |
| Coordinate validation                 |          8 |
| Valid moves                           |          6 |
| Shortest paths                        |          8 |
| Error handling and input preservation |          4 |
| Exhaustive verification               |          2 |
| **Total**                             |     **28** |

```mermaid
pie showData
    title Test Distribution
    "Coordinate Validation" : 8
    "Valid Moves" : 6
    "Shortest Paths" : 8
    "Error Handling" : 4
    "Exhaustive Verification" : 2
```

### Exhaustive Path Verification

The test suite uses the Floyd-Warshall algorithm
as an independent reference to verify the shortest
distances produced by BFS.

```mermaid
flowchart TD
    A[64 Starting Positions] --> C[4096 Ordered Pairs]
    B[64 Destination Positions] --> C
    C --> D[BFS Path Calculation]
    C --> E[Floyd-Warshall Distance Matrix]
    D --> F[Compare Minimum Distances]
    E --> F
    F --> G[Validate Every Path]
```

| Verification              | Expected Result |
| ------------------------- | --------------: |
| Automated test cases      |              28 |
| Board positions           |              64 |
| Paths verified            |           4,096 |
| Maximum shortest distance |         6 moves |

### Edge Cases Covered

- Starting and destination positions are identical
- Destination is one move away
- Opposite corners
- Multiple shortest paths
- Negative coordinates
- Out-of-board coordinates
- Decimal coordinates
- Invalid input types
- Repeated function calls
- Original input preservation
- Cyclic graph connections
- Legal movement validation

## Algorithm Complexity

| Operation                   | Time Complexity | Space Complexity |
| --------------------------- | --------------- | ---------------- |
| Coordinate validation       | O(1)            | O(1)             |
| Legal move generation       | O(1)            | O(1)             |
| Standard BFS                | O(V + E)        | O(V)             |
| BFS with stored paths       | O(V + E + VD)   | O(VD)            |
| Floyd-Warshall verification | O(V³)           | O(V²)            |

Where:

- V = Number of vertices
- E = Number of edges
- D = Maximum shortest-path length

The implementation stores complete paths in the queue
for simplicity and readability.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- JavaScript Modules
- DOM Manipulation
- SVG
- CSS Grid & Flexbox
- Async/Await
- Performance API
- Node.js
- Node.js Assert
- Mermaid Diagrams
- Git & GitHub
- GitHub Pages

## Project Structure

```text
knight-travails/
├── knightMoves.js
├── main.js
├── test.js
├── package.json
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### Interactive Website

Open index.html using VS Code Live Server.

### Console Demonstration

```bash
node main.js
```

### Automated Tests

```bash
node test.js
```

No npm dependencies or API keys required.

## What I Learned

| Concept                  | Application                                 |
| ------------------------ | ------------------------------------------- |
| Graph theory             | Representing chessboard connections         |
| Implicit graphs          | Generating neighboring vertices dynamically |
| Breadth-First Search     | Finding minimum-length paths                |
| Queue data structure     | Processing positions in order               |
| Set data structure       | Preventing repeated exploration             |
| Shortest-path algorithms | Finding efficient routes                    |
| Floyd-Warshall algorithm | Independent distance verification           |
| Exhaustive testing       | Testing every start/end combination         |
| SVG                      | Visualizing calculated paths                |
| Asynchronous programming | Animating graph traversal                   |
| Performance measurement  | Measuring algorithm execution               |
| State management         | Managing playback and challenge modes       |

## My Reflection

Apparently, the shortest path isn't always a straight line. 😂

KnightQuest helped me understand how graph traversal
algorithms can solve real problems and how mathematical
concepts can become interactive learning experiences.

## Learning Resource

[The Odin Project — Knights Travails](https://www.theodinproject.com/lessons/javascript-knights-travails)

## Author

**Upeka Rathnayaka**

[GitHub Profile](https://github.com/UpekaR)

---

Think ahead. Move smarter. Make every move count. ♞
