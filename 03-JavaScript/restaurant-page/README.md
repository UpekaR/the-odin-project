# 🌴 Ceylon & Spice — Restaurant Page

_A little taste of paradise, served with JavaScript._

## Overview

Ceylon & Spice is a Sri Lankan-inspired restaurant website developed as part of The Odin Project's Full Stack JavaScript curriculum.

The project combines traditional Sri Lankan cuisine with modern web development, focusing on JavaScript modules, dynamic DOM manipulation, npm package management and Webpack.

## Live Demo

[Explore Ceylon & Spice](https://upekar.github.io/the-odin-project/03-JavaScript/restaurant-page/dist/)

## Features

- Sri Lankan-inspired restaurant design
- Dynamic homepage with hero photography
- Interactive food menu with images and prices
- Contact information and opening hours
- Tab navigation without page reloads
- Active navigation indicators
- Explore Menu button
- Responsive layout
- Lazy-loaded food photography
- JavaScript-generated page content

## Technologies & Tools

- HTML5
- CSS3
- JavaScript (ES6+)
- ES6 Modules
- DOM Manipulation
- CSS Flexbox and Grid
- npm
- Webpack
- Webpack CLI
- Webpack Dev Server
- HTML Webpack Plugin
- CSS Loader
- Style Loader
- Webpack Asset Modules
- Git and GitHub
- GitHub Pages
- Visual Studio Code

## Project Structure

    restaurant-page/
    ├── src/
    │   ├── assets/
    │   │   ├── hero.jpg
    │   │   ├── kottu.jpg
    │   │   ├── rice-curry.jpg
    │   │   ├── hoppers.jpg
    │   │   ├── devilled-chicken.jpg
    │   │   ├── watalappam.jpg
    │   │   └── ceylon-tea.jpg
    │   ├── index.html
    │   ├── index.js
    │   ├── home.js
    │   ├── menu.js
    │   ├── contact.js
    │   └── style.css
    ├── dist/
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── webpack.config.js
    └── README.md

## Application Architecture

| Module            | Responsibility                               |
| ----------------- | -------------------------------------------- |
| index.js          | Application entry point and navigation logic |
| home.js           | Dynamic homepage rendering                   |
| menu.js           | Food data and dynamic menu rendering         |
| contact.js        | Contact information and opening hours        |
| style.css         | Styling, layout and responsiveness           |
| webpack.config.js | Module bundling and asset management         |

## Getting Started

Clone the repository:

    git clone https://github.com/UpekaR/the-odin-project.git

Navigate to the project directory:

    cd the-odin-project/03-JavaScript/restaurant-page

Install dependencies:

    npm install

Start the local development server:

    npx webpack serve

Open `http://localhost:8080` in your browser while the development server is running.

For Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is restricted.

## Production Build

Generate the production-ready application:

    npx webpack --mode production

The bundled application is generated inside the `dist` directory.

The production build is published through GitHub Pages as part of the main Odin Project repository.

## What I Learned

- Configuring Webpack from scratch
- Managing project dependencies using npm
- Importing and exporting JavaScript modules
- Dynamically generating HTML elements
- Separating application logic into independent modules
- Implementing tab-based navigation
- Rendering content from arrays of objects
- Importing and bundling image assets
- Implementing responsive layouts
- Managing development and production builds
- Configuring Git ignore rules
- Resolving Git merge conflicts
- Preparing a bundled application for deployment

## Software Engineering Practices

- Modular application architecture
- Separation of concerns
- Reusable functions
- Data-driven UI rendering
- Dependency management
- Asset optimisation through lazy loading
- Responsive web design
- Version control and documentation

## Future Improvements

- Menu category filters
- Vegetarian and allergen indicators
- Table reservation interface
- Multilingual support
- Online ordering interface
- Customer reviews

## Learning Resources

- [The Odin Project — Restaurant Page](https://www.theodinproject.com/lessons/node-path-javascript-restaurant-page)
- [Webpack Documentation](https://webpack.js.org/)
- [MDN Web Docs](https://developer.mozilla.org/)

## Note

Ceylon & Spice is a fictional restaurant created for educational and portfolio purposes.

## Author

**Upeka Rathnayaka**

Information Systems | Software Development | Cybersecurity

[GitHub](https://github.com/UpekaR)

---

_Made with JavaScript, creativity and a generous amount of Ceylon spices._ 🌶️
