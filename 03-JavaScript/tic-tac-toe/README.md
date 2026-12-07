# XOXO ♡

Little squares. Big rivalries.

A playful take on the classic Tic Tac Toe game, with pastel
colours, a little competitive energy and a computer opponent
that might be harder to beat than expected!

Built as part of The Odin Project's JavaScript course.

## 🛠️ Built With

- HTML5
- CSS3
- Vanilla JavaScript
- CSS Grid
- LocalStorage
- Web Audio API
- Lucide Icons
- Google Fonts

## ✨ Features

- Classic Tic Tac Toe gameplay
- Local two-player mode
- Single-player mode
- Three computer difficulty levels
- Minimax algorithm for hard difficulty
- Custom player names
- Automatic win and draw detection
- Winning cell animations
- Score tracking
- Match history
- Round management
- Optional sound effects
- Light and dark themes
- Persistent scores and preferences
- Responsive design

## 🤖 Computer Opponent

| Difficulty | Strategy                                                      |
| ---------- | ------------------------------------------------------------- |
| Easy       | Random available moves                                        |
| Medium     | Strategic moves, winning opportunities and defensive blocking |
| Hard       | Minimax algorithm to determine the optimal move               |

## 🧩 Application Architecture

The application follows a modular approach using factory
functions and Immediately Invoked Function Expressions (IIFEs).

| Module            | Responsibility                                    |
| ----------------- | ------------------------------------------------- |
| Gameboard         | Board state, valid moves and winning combinations |
| Player Factory    | Player object creation                            |
| GameController    | Game flow, turns, scores and results              |
| ComputerPlayer    | Computer opponent and decision-making algorithms  |
| SoundController   | Sound effects and preferences                     |
| DisplayController | DOM manipulation and user interactions            |

## 🧪 Testing Checklist

### Core Gameplay

- [ ] Start a two-player game
- [ ] Enter custom player names
- [ ] Verify alternating X and O turns
- [ ] Prevent moves in occupied squares
- [ ] Detect horizontal wins
- [ ] Detect vertical wins
- [ ] Detect diagonal wins
- [ ] Detect a draw
- [ ] Prevent moves after game over

### Computer Opponent

- [ ] Verify easy difficulty
- [ ] Verify medium difficulty
- [ ] Verify hard difficulty
- [ ] Verify Minimax prevents avoidable losses
- [ ] Prevent human moves during the computer's turn
- [ ] Restart while the computer is thinking

### Game Management

- [ ] Restart an unfinished round
- [ ] Start the next round
- [ ] Verify accurate score tracking
- [ ] Verify match history
- [ ] Reset scores and match history
- [ ] Start a new match with different settings

### User Interface

- [ ] Verify winning cell animations
- [ ] Switch between light and dark mode
- [ ] Enable and disable sound effects
- [ ] Verify keyboard navigation
- [ ] Test desktop responsiveness
- [ ] Test tablet responsiveness
- [ ] Test mobile responsiveness

### Data Persistence

- [ ] Verify saved scores after refreshing
- [ ] Verify saved match history
- [ ] Verify saved player names
- [ ] Verify saved difficulty preference
- [ ] Verify saved theme preference
- [ ] Verify saved sound preference

## 📚 What I Learned

- Factory functions
- Immediately Invoked Function Expressions (IIFEs)
- Module pattern
- JavaScript closures
- Private variables
- Encapsulation
- Separation of concerns
- Game state management
- Recursive algorithms
- Minimax algorithm
- DOM manipulation
- Asynchronous behaviour with setTimeout
- Web Audio API
- LocalStorage
- Manual software testing

## 🚀 Future Improvements

- Online multiplayer
- Custom board themes
- Player avatars
- Timed game mode
- Tournament mode
- Detailed player statistics
- Automated unit testing

## 🌐 Live Demo

[Play XOXO](https://upekar.github.io/the-odin-project/03-JavaScript/tic-tac-toe/)

---

Part of [The Odin Project](https://www.theodinproject.com/) journey.

_Made with curiosity, code and a little love._

_Love at first move._ 💗
