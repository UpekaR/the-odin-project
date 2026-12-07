# Midnight Focus 🌙

> Less chaos. More clarity.

Midnight Focus is a productivity and task management application developed as part of The Odin Project's JavaScript curriculum.

Designed for ambitious minds, procrastinators and perfectionists, it combines task management, project organisation and focused work sessions in a calm, distraction-free workspace.

## Live Demo

[Explore Midnight Focus](https://upekar.github.io/the-odin-project/03-JavaScript/todo-list/dist/)

## Features

### Task Management

- Create, edit, complete and delete tasks.
- Set deadlines and priority levels.
- Add descriptions and personal notes.
- Estimate task completion time.
- Break larger tasks into smaller subtasks.
- Track task completion progress.
- Move tasks between projects.

### Project Management

- Create custom projects.
- Rename projects and customise their colours.
- View project-specific tasks.
- Display live task counters.
- Move tasks to Inbox when a project is deleted.

### Smart Workspace

- All Tasks
- Inbox
- Today
- Upcoming
- Overdue
- Quick Wins
- Brain Dump
- Completed

### Focus Studio

- Built-in Pomodoro timer.
- Focus, short break and long break modes.
- Custom session durations.
- Task-specific focus sessions.
- Start, pause, resume and reset controls.
- Session completion sound.
- Daily focus statistics.
- Focus session history.

### Additional Features

- Productivity dashboard.
- Live progress tracking.
- Task searching, filtering and sorting.
- Rotating motivational quotes.
- Automatic local data persistence.
- JSON backup export and restore.
- Responsive dark-themed interface.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Object-Oriented Programming
- ES6 Modules
- DOM Manipulation
- LocalStorage
- JSON
- Web Audio API
- npm
- Webpack
- Git and GitHub
- GitHub Pages

## Project Structure

    todo-list/
    ├── src/
    │   ├── assets/
    │   ├── modules/
    │   │   ├── filters.js
    │   │   ├── focusUI.js
    │   │   ├── project.js
    │   │   ├── storage.js
    │   │   ├── taskManager.js
    │   │   ├── timer.js
    │   │   ├── todo.js
    │   │   ├── ui.js
    │   │   └── utils.js
    │   ├── index.html
    │   ├── index.js
    │   └── style.css
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── webpack.config.js
    └── README.md

## Getting Started

Clone the repository:

    git clone https://github.com/UpekaR/the-odin-project.git

Navigate to the project:

    cd the-odin-project/03-JavaScript/todo-list

Install dependencies:

    npm install

Start the development server:

    npm start

Create a production build:

    npx webpack --mode production

## Data Storage

Tasks, projects and completed focus sessions are stored locally in the browser.

No account, external database or backend server is required.

The application includes JSON backup and restore functionality to help users manage their data.

## Learning Outcomes

- Building modular JavaScript applications.
- Applying object-oriented programming principles.
- Separating application logic from presentation.
- Managing application state.
- Implementing CRUD operations.
- Working with browser storage and JSON.
- Developing countdown timers and session tracking.
- Implementing data backup and validation.
- Building responsive, interactive user interfaces.
- Managing dependencies and production builds using Webpack.

## Future Improvements

- Calendar integration.
- Recurring tasks.
- Advanced productivity analytics.
- Cloud synchronisation.
- Cross-device accessibility.
- AI-powered task prioritisation.

## Learning Resource

[The Odin Project — Todo List](https://www.theodinproject.com/lessons/node-path-javascript-todo-list)

## Author

**Upeka Rathnayaka**

Information Systems | Software Development | Cybersecurity

[GitHub](https://github.com/UpekaR)

---

_Big dreams. Small steps. Real progress._

_Progress over perfection — one task at a time._ 🌙
