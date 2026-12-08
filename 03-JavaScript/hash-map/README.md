# HashMap 🗂️

Because searching everywhere is not a personality trait. 😂

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Tests](https://img.shields.io/badge/Test%20Cases-48-blue?style=flat-square)
![Extra Credit](https://img.shields.io/badge/Extra%20Credit-HashSet-success?style=flat-square)

## About

A custom HashMap implementation built from scratch using
JavaScript, featuring collision handling, dynamic resizing
and an additional HashSet implementation.

Built as part of The Odin Project's JavaScript curriculum.

## What I Built

### HashMap Architecture

```mermaid
flowchart LR
    A[Key] --> B[Hash Function]
    B --> C[Bucket Index]
    C --> D[Bucket]
    D --> E[Key-Value Pair]
```

| Property           | Configuration     |
| ------------------ | ----------------- |
| Initial capacity   | 16                |
| Load factor        | 0.75              |
| Prime number       | 31                |
| Collision handling | Separate chaining |
| Growth strategy    | Double capacity   |
| Key type           | String            |

### HashMap Methods

| Method          | Purpose                    |
| --------------- | -------------------------- |
| hash(key)       | Generate a bucket index    |
| set(key, value) | Insert or update an entry  |
| get(key)        | Retrieve a value           |
| has(key)        | Check whether a key exists |
| remove(key)     | Remove an entry            |
| length()        | Count stored keys          |
| clear()         | Remove all entries         |
| keys()          | Return all keys            |
| values()        | Return all values          |
| entries()       | Return all key-value pairs |

### Collision Handling

Different keys can generate the same hash index.

```mermaid
flowchart TD
    A["Key: Aa"] --> C[Hash Index: 0]
    B["Key: BB"] --> C
    C --> D["Bucket 0"]
    D --> E["Aa: 1"]
    D --> F["BB: 2"]
```

Separate chaining allows multiple entries to coexist
inside the same bucket without overwriting each other.

### Automatic Resizing

```mermaid
flowchart TD
    A[Insert Entry] --> B{Load Level > 0.75?}
    B -->|No| C[Keep Current Capacity]
    B -->|Yes| D[Double Capacity]
    D --> E[Create New Buckets]
    E --> F[Rehash Existing Entries]
    F --> G[Continue Operations]
```

| Stage                 | Entries | Capacity | Load Level |
| --------------------- | ------: | -------: | ---------: |
| Initial population    |      12 |       16 |        75% |
| Update existing keys  |      12 |       16 |        75% |
| Insert new key        |      13 |       32 |    40.625% |
| Update after resizing |      13 |       32 |    40.625% |
| Remove an entry       |      12 |       32 |      37.5% |
| Clear                 |       0 |       32 |         0% |

### Extra Credit — HashSet

```mermaid
flowchart LR
    A[HashSet] --> B[HashMap]
    B --> C[Hash Function]
    C --> D[Unique Keys]
```

| HashMap                 | HashSet                |
| ----------------------- | ---------------------- |
| Key-value pairs         | Unique keys            |
| set()                   | add()                  |
| Updates existing values | Ignores duplicate keys |
| Value retrieval         | Membership checking    |

## Automated Testing

48 automated test cases covering normal operations,
edge cases, collisions and automatic resizing.

| Test Category      | Test Cases |
| ------------------ | ---------: |
| Initialization     |          4 |
| Hashing            |          5 |
| Set & Get          |          5 |
| Collisions         |          4 |
| Membership         |          3 |
| Removal            |          3 |
| Collections        |          4 |
| Automatic Resizing |          8 |
| Clear              |          3 |
| HashSet            |          9 |
| **Total**          |     **48** |

```mermaid
pie showData
    title Test Distribution
    "Core Operations" : 19
    "Hashing & Collisions" : 9
    "Initialization & Clear" : 7
    "Resizing" : 8
    "HashSet" : 9
```

### Edge Cases

- [x] Empty string keys
- [x] Extremely long keys
- [x] Duplicate keys
- [x] Hash collisions
- [x] Undefined and null values
- [x] Invalid key types
- [x] Out-of-bounds bucket access
- [x] Multiple capacity expansions
- [x] Reusing cleared hash maps

## Algorithm Complexity

| Operation | Average        | Worst Case |
| --------- | -------------- | ---------- |
| hash()    | O(k)           | O(k)       |
| set()     | O(1) amortized | O(n² + b)  |
| get()     | O(1)           | O(n)       |
| has()     | O(1)           | O(n)       |
| remove()  | O(1)           | O(n)       |
| length()  | O(1)           | O(1)       |
| clear()   | O(b)           | O(b)       |
| keys()    | O(b + n)       | O(b + n)   |
| values()  | O(b + n)       | O(b + n)   |
| entries() | O(b + n)       | O(b + n)   |

- n = number of stored entries
- b = bucket capacity
- k = key length

Average-case operations assume bounded key lengths
and reasonably distributed hashes.

Worst-case insertion includes resizing and reinserting
entries into heavily colliding buckets.

## Technologies Used

- JavaScript (ES6+)
- Node.js
- JavaScript Modules
- Node.js Assert
- Mermaid Diagrams
- Git & GitHub

## Project Structure

```text
hash-map/
├── HashMap.js
├── HashSet.js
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

No external dependencies required.

## What I Learned

| Concept              | Application                          |
| -------------------- | ------------------------------------ |
| Hashing              | Converting keys into bucket indices  |
| Separate chaining    | Resolving collisions                 |
| Load factor          | Monitoring storage utilization       |
| Dynamic resizing     | Expanding storage capacity           |
| Rehashing            | Redistributing existing entries      |
| Composition          | Reusing HashMap inside HashSet       |
| Unit testing         | Testing functionality and edge cases |
| Algorithm complexity | Understanding performance trade-offs |

## My Reflection

Finding things quickly is apparently an entire science.

This project helped me understand how hashing, collision
handling and dynamic memory allocation work together
to create efficient data structures.

## Learning Resource

[The Odin Project — HashMap](https://www.theodinproject.com/lessons/javascript-hashmap)

## Author

**Upeka Rathnayaka**

[GitHub Profile](https://github.com/UpekaR)

---

Stay organized. Handle collisions. Keep growing. 🚀
