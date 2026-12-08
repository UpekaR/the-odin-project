# TreeLab. 🌳

Where data grows in order.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-40%2F40-success?style=flat-square)

## About

TreeLab is an interactive binary search tree visualizer
that brings data structures and algorithms to life.

Built from scratch as part of The Odin Project's
JavaScript curriculum.

## Live Demo

[Explore TreeLab.](https://upekar.github.io/the-odin-project/03-JavaScript/binary-search-trees/)

## What I Built

### Binary Search Tree

```mermaid
graph TD
    A((8)) --> B((4))
    A --> C((12))
    B --> D((2))
    B --> E((6))
    C --> F((10))
    C --> G((14))

    style A fill:#34d399,color:#06251a
```

| Property      | Description            |
| ------------- | ---------------------- |
| Root          | Starting node          |
| Left subtree  | Smaller values         |
| Right subtree | Larger values          |
| Leaf          | Node without children  |
| Height        | Longest path to a leaf |
| Depth         | Distance from the root |

### Tree Operations

| Method              | Purpose                     |
| ------------------- | --------------------------- |
| buildTree()         | Construct a balanced BST    |
| includes()          | Search for a value          |
| insert()            | Insert a unique value       |
| deleteItem()        | Remove a node               |
| levelOrderForEach() | Breadth-first traversal     |
| preOrderForEach()   | Preorder traversal          |
| inOrderForEach()    | Inorder traversal           |
| postOrderForEach()  | Postorder traversal         |
| height()            | Calculate node height       |
| depth()             | Calculate node depth        |
| isBalanced()        | Check balance at every node |
| rebalance()         | Restore tree balance        |

### Tree Traversals

| Algorithm   | Traversal Order              |
| ----------- | ---------------------------- |
| Level order | 8 → 4 → 12 → 2 → 6 → 10 → 14 |
| Preorder    | 8 → 4 → 2 → 6 → 12 → 10 → 14 |
| Inorder     | 2 → 4 → 6 → 8 → 10 → 12 → 14 |
| Postorder   | 2 → 6 → 4 → 10 → 14 → 12 → 8 |

### Rebalancing

```mermaid
flowchart LR
    A[Unbalanced Tree] --> B[Inorder Traversal]
    B --> C[Sorted Values]
    C --> D[Recursive Construction]
    D --> E[Balanced Tree]
```

```mermaid
graph TD
    subgraph Before
        A((2)) --> B((4))
        B --> C((6))
        C --> D((8))
        D --> E((10))
    end

    subgraph After
        F((6)) --> G((2))
        F --> H((8))
        G --> I((4))
        H --> J((10))
    end

    style A fill:#fbbf24,color:#302000
    style F fill:#34d399,color:#06251a
```

## Interactive Visualizer

| Feature             | Description                    |
| ------------------- | ------------------------------ |
| Dynamic SVG         | Live tree visualization        |
| Tree operations     | Insert, delete and search      |
| Node inspector      | Height, depth and child values |
| Random generation   | Generate balanced trees        |
| Custom tree builder | Enter custom numeric values    |
| Balance monitoring  | Real-time balance status       |
| Rebalancing         | Restore balanced structure     |
| Animated traversal  | Visualize all four algorithms  |
| Speed control       | Adjustable animation speed     |
| Operation history   | Track recent operations        |
| Responsive design   | Desktop and mobile layouts     |

## Application Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[script.js]
    B --> C[Tree.js]
    C --> D[Node.js]
    B --> E[SVG Visualization]
    B --> F[Dashboard Statistics]
    B --> G[Traversal Animation]
    B --> H[Operation History]
    I[test.js] --> C
    J[main.js] --> C
```

## Automated Testing

| Category              |  Tests |
| --------------------- | -----: |
| Initialization        |      7 |
| Search                |      3 |
| Insertion             |      4 |
| Deletion              |      8 |
| Traversals            |      6 |
| Height                |      4 |
| Depth                 |      4 |
| Balance & Rebalancing |      4 |
| **Total**             | **40** |

```mermaid
pie showData
    title Test Distribution
    "Initialization" : 7
    "Search & Insertion" : 7
    "Deletion" : 8
    "Traversals" : 6
    "Height & Depth" : 8
    "Balance & Rebalancing" : 4
```

### Test Results

```text
All 40 tests passed!
```

### Edge Cases

- [x] Empty trees
- [x] Duplicate values
- [x] Unsorted input
- [x] Missing values
- [x] Leaf node deletion
- [x] Single-child deletion
- [x] Two-child deletion
- [x] Root deletion
- [x] Missing traversal callbacks
- [x] Imbalance below the root
- [x] Data preservation after rebalancing

## Algorithm Complexity

| Operation     | Balanced Tree | Worst Case |
| ------------- | ------------- | ---------- |
| Build tree    | O(n log n)    | O(n log n) |
| Search        | O(log n)      | O(n)       |
| Insertion     | O(log n)      | O(n)       |
| Deletion      | O(log n)      | O(n)       |
| Traversal     | O(n)          | O(n)       |
| Height        | O(n)          | O(n)       |
| Depth         | O(log n)      | O(n)       |
| Balance check | O(n)          | O(n)       |
| Rebalance     | O(n)          | O(n)       |

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- JavaScript Modules
- SVG
- DOM Manipulation
- Async/Await
- Node.js
- Node.js Assert
- Mermaid Diagrams
- Git & GitHub
- GitHub Pages

## Project Structure

```text
binary-search-trees/
├── Node.js
├── Tree.js
├── prettyPrint.js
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

No external dependencies required.

## What I Learned

| Concept                  | Application                      |
| ------------------------ | -------------------------------- |
| Binary search trees      | Hierarchical data organization   |
| Recursion                | Tree construction and traversal  |
| Breadth-first search     | Level-order traversal            |
| Depth-first search       | Preorder, inorder and postorder  |
| Node manipulation        | Insertion and deletion           |
| Tree balancing           | Maintaining efficient operations |
| SVG                      | Dynamic data visualization       |
| Asynchronous programming | Traversal animations             |
| Unit testing             | Algorithm verification           |

## My Reflection

Apparently, even trees need balance in their lives. 😂

Building TreeLab helped me understand not only how
binary search trees work, but also how to transform
abstract algorithms into interactive visual experiences.

## Learning Resource

[The Odin Project — Binary Search Trees](https://www.theodinproject.com/lessons/javascript-binary-search-trees)

## Author

**Upeka Rathnayaka**

[GitHub Profile](https://github.com/UpekaR)

---

Stay rooted. Find balance. Keep growing. 🌳
