# Linked Lists 🔗

Everything is connected. Literally.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-34%2F34-success?style=flat-square)
![Extra Credit](https://img.shields.io/badge/Extra%20Credit-Completed-success?style=flat-square)

## About the Project

Part of The Odin Project's Full Stack JavaScript curriculum,
exploring singly linked lists, node references and dynamic
data structures.

## What I Built

### Linked List Structure

```mermaid
flowchart LR
    H[Head] --> A[Dog]
    A --> B[Cat]
    B --> C[Parrot]
    C --> D[Hamster]
    D --> E[Snake]
    E --> F[Turtle]
    F --> G[null]
    T[Tail] --> F

    style A fill:#DBEAFE,stroke:#2563EB,color:#1E40AF
    style F fill:#DCFCE7,stroke:#16A34A,color:#166534
```

Each node contains two properties:

| Property   | Purpose                  |
| ---------- | ------------------------ |
| `value`    | Stores the data          |
| `nextNode` | References the next node |

### Supported Operations

| Method                       | Purpose                       | Time Complexity |
| ---------------------------- | ----------------------------- | --------------- |
| `append(value)`              | Add to the end                | O(1)            |
| `prepend(value)`             | Add to the beginning          | O(1)            |
| `size()`                     | Count the nodes               | O(1)            |
| `head()`                     | Return the first value        | O(1)            |
| `tail()`                     | Return the last value         | O(1)            |
| `at(index)`                  | Access a value by index       | O(n)            |
| `pop()`                      | Remove the first node         | O(1)            |
| `contains(value)`            | Check if a value exists       | O(n)            |
| `findIndex(value)`           | Find the first matching index | O(n)            |
| `toString()`                 | Display the list              | O(n)            |
| `insertAt(index, ...values)` | Insert multiple nodes         | O(n + k)        |
| `removeAt(index)`            | Remove a node by index        | O(n)            |

Here, n represents the number of existing nodes and k
represents the number of values being inserted.

### Extra Credit — Inserting Nodes

```javascript
list.insertAt(1, 10, 11);
```

```mermaid
flowchart TD
    subgraph Before
        A[1] --> B[2] --> C[3] --> D[null]
    end

    subgraph After
        E[1] --> F[10] --> G[11] --> H[2] --> I[3] --> J[null]
    end

    Before --> After

    style F fill:#DCFCE7,stroke:#16A34A,color:#166534
    style G fill:#DCFCE7,stroke:#16A34A,color:#166534
```

### Extra Credit — Removing Nodes

```javascript
list.removeAt(1);
```

```mermaid
flowchart TD
    subgraph Before
        A[1] --> B[2] --> C[3] --> D[null]
    end

    subgraph After
        E[1] --> F[3] --> G[null]
    end

    Before --> After

    style B fill:#FEE2E2,stroke:#DC2626,color:#991B1B
    style F fill:#DCFCE7,stroke:#16A34A,color:#166534
```

## Test Results

| Test Category         |    Passed |
| --------------------- | --------: |
| Node Initialization   |       1/1 |
| Empty List            |       5/5 |
| Append & Prepend      |       4/4 |
| Access & Pop          |       4/4 |
| Search                |       5/5 |
| String Representation |       1/1 |
| Insertion             |       6/6 |
| Removal               |       6/6 |
| Additional Edge Cases |       2/2 |
| **Total**             | **34/34** |

```text
All 34 tests passed!
Exit code: 0
```

### Edge Cases Covered

- [x] Empty lists
- [x] Single-node lists
- [x] Invalid indices
- [x] Duplicate values
- [x] Multiple value insertion
- [x] Removing head and tail nodes
- [x] Different data types
- [x] Reusing an emptied list
- [x] RangeError handling

## Technologies Used

- JavaScript (ES6+)
- Node.js
- Node.js Assert
- Object-Oriented Programming
- Git & GitHub
- Mermaid Diagrams

## Project Structure

```text
linked-lists/
├── Node.js
├── LinkedList.js
├── main.js
├── test.js
├── package.json
└── README.md
```

## Getting Started

Run the demonstration:

```bash
node main.js
```

Run the automated tests:

```bash
node test.js
```

No external dependencies required!

## What I Learned

| Concept         | My Takeaway                                       |
| --------------- | ------------------------------------------------- |
| Nodes           | Small objects can build complex structures.       |
| References      | Connecting objects creates relationships.         |
| Traversal       | Sometimes you have to take the long way around.   |
| Data Structures | How data is organized matters.                    |
| Optimization    | Keeping track of the tail saves unnecessary work. |
| Edge Cases      | Even an empty list deserves attention.            |

## My Reflection

At first, linked lists looked like arrays with extra steps.

But understanding how nodes connect, disconnect and reconnect
helped me see how more complex data structures are built.

One broken reference and suddenly everyone loses their connections!

## Learning Resource

[The Odin Project — Linked Lists](https://www.theodinproject.com/lessons/javascript-linked-lists)

## Author

**Upeka Rathnayaka**

---

Stay connected. Keep growing. 🔗
