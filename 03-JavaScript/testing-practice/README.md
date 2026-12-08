# Testing Practice 🧪

Because apparently, "it works on my computer" isn't enough. 😂

## About the Project

This project is part of The Odin Project's Full Stack JavaScript
curriculum, where I explored unit testing and Test-Driven
Development (TDD) using Jest.

Instead of building another web application, this time I focused
on writing reliable JavaScript functions and testing whether
they actually do what they're supposed to do.

## What I Built

| Function      | What it does                                               |
| ------------- | ---------------------------------------------------------- |
| capitalize    | Capitalizes the first letter of a string                   |
| reverseString | Reverses a string                                          |
| calculator    | Performs basic mathematical operations                     |
| caesarCipher  | Encrypts and decrypts text using letter shifts             |
| analyzeArray  | Finds the average, minimum, maximum and length of an array |

## Test Results

After a little debugging and a few moments of confusion,
everything finally turned green!

| Test Suite     |    Passed |
| -------------- | --------: |
| Capitalize     |       5/5 |
| Reverse String |       5/5 |
| Calculator     |       8/8 |
| Caesar Cipher  |     11/11 |
| Analyze Array  |       7/7 |
| **Total**      | **36/36** |

### Code Coverage

- Statements: 100%
- Branches: 100%
- Functions: 100%
- Lines: 100%

## Technologies Used

- JavaScript (ES6+)
- Jest
- Babel
- npm
- Git & GitHub

## Getting Started

Install the dependencies:

```bash
npm install
```

Run all tests:

```bash
npm test
```

Generate the test coverage report:

```bash
npm run test:coverage
```

Run tests in watch mode:

```bash
npm run test:watch
```

## What I Learned

- How to write and organize unit tests using Jest.
- How the Red, Green and Refactor cycle works.
- How to test unexpected inputs and edge cases.
- How to handle errors and exceptions.
- How to configure Jest and Babel for ES6 modules.
- How to generate and understand code coverage reports.
- Why writing working code and writing reliable code
  are two different things.

## My Reflection

This project taught me to think beyond simply making code work.

What happens if the input is empty? What if someone divides
by zero? What if the user enters something unexpected?

Testing helped me look at my code from a different perspective
and understand why even the smallest functions deserve attention.

Also, seeing 36 passing tests and 100% coverage was
surprisingly satisfying!

## Learning Resource

[The Odin Project — Testing Practice](https://www.theodinproject.com/lessons/node-path-javascript-testing-practice)

## Author

**Upeka Rathnayaka**

---

Write it. Break it. Fix it. Test it again. 🧪
