# Recursion 🔁

Why solve a big problem when you can make it smaller
and ask yourself to solve it again?

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Algorithms](https://img.shields.io/badge/Algorithms-Recursion-blue?style=flat-square)

## About the Project

Part of The Odin Project's Full Stack JavaScript curriculum,
exploring recursion, iteration and divide-and-conquer algorithms.

## What I Built

| Function      | Approach           | Purpose                                |
| ------------- | ------------------ | -------------------------------------- |
| `fibs()`      | Iteration          | Generate Fibonacci numbers             |
| `fibsRec()`   | Recursion          | Generate Fibonacci numbers recursively |
| `mergeSort()` | Divide and Conquer | Sort an array                          |

### 01 — Fibonacci Sequence

Each number is the sum of the previous two numbers.

```mermaid
flowchart LR
    A["0"] --> B["1"]
    B --> C["1"]
    C --> D["2"]
    D --> E["3"]
    E --> F["5"]
    F --> G["8"]
    G --> H["13"]
```

```javascript
fibs(8);
fibsRec(8);

// Both return:
// [0, 1, 1, 2, 3, 5, 8, 13]
```

### 02 — Recursive Fibonacci

Keep calling the same function until the base case is reached.

```mermaid
flowchart TD
    A["fibsRec(5)"] --> B["fibsRec(4)"]
    B --> C["fibsRec(3)"]
    C --> D["fibsRec(2)"]
    D --> E["Base case: 0, 1"]
    E --> F["0, 1, 1"]
    F --> G["0, 1, 1, 2"]
    G --> H["0, 1, 1, 2, 3"]

    style E fill:#FEF3C7,stroke:#D97706,color:#92400E
    style H fill:#DCFCE7,stroke:#16A34A,color:#166534
```

### 03 — Merge Sort

Divide. Sort. Merge. Repeat.

```mermaid
flowchart TD
    A["8, 3, 5, 1"] --> B["8, 3"]
    A --> C["5, 1"]
    B --> D["8"]
    B --> E["3"]
    C --> F["5"]
    C --> G["1"]
    D --> H["3, 8"]
    E --> H
    F --> I["1, 5"]
    G --> I
    H --> J["1, 3, 5, 8"]

    style A fill:#FEE2E2,stroke:#DC2626,color:#991B1B
    style H fill:#DBEAFE,stroke:#2563EB,color:#1E40AF
    style I fill:#DBEAFE,stroke:#2563EB,color:#1E40AF
    style J fill:#DCFCE7,stroke:#16A34A,color:#166534
```

## Testing

| Test Category             | Test Cases |
| ------------------------- | ---------: |
| Iterative Fibonacci       |          5 |
| Recursive Fibonacci       |          5 |
| Comparing Both Approaches |          1 |
| Merge Sort                |          9 |
| **Total**                 |     **20** |

### Edge Cases Covered

- [x] Empty arrays
- [x] Single elements
- [x] Negative numbers
- [x] Duplicate numbers
- [x] Already sorted arrays
- [x] Reverse sorted arrays
- [x] Preserving the original array

## Algorithm Complexity

| Algorithm           | Time       | Auxiliary Space |
| ------------------- | ---------- | --------------- |
| Iterative Fibonacci | O(n)       | O(1)            |
| Recursive Fibonacci | O(n)       | O(n)            |
| Merge Sort          | O(n log n) | O(n)            |

Fibonacci space complexity excludes the returned sequence.

## Technologies Used

- JavaScript (ES6+)
- Node.js
- Node.js Assert
- Git & GitHub
- Mermaid diagrams

## Project Structure

```text
recursion/
├── fibonacci.js
├── mergeSort.js
├── test.js
├── package.json
└── README.md
```

## Getting Started

Run the project:

```bash
node test.js
```

Or:

```bash
npm test
```

No external dependencies required!

## What I Learned

| Concept              | My Takeaway                                               |
| -------------------- | --------------------------------------------------------- |
| Recursion            | A function can solve smaller versions of its own problem. |
| Base Cases           | Every recursive journey needs somewhere to stop.          |
| Iteration            | Sometimes a simple loop is all you need.                  |
| Divide and Conquer   | Smaller problems are easier to solve.                     |
| Algorithm Complexity | Working code is good. Efficient code is better.           |
| Testing              | Never assume. Always verify.                              |

## My Reflection

Recursion felt like going in circles until I understood
the importance of a base case.

Turns out, breaking big problems into smaller ones is
pretty useful outside programming too.

## Learning Resource

[The Odin Project — Recursion](https://www.theodinproject.com/lessons/javascript-recursion)

## Author

**Upeka Rathnayaka**

---

Think smaller. Solve smarter. Repeat. 🔁
