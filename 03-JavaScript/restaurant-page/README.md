# 🌴 Ceylon & Spice — Restaurant Page

A little taste of paradise, served with JavaScript.

A Sri Lankan restaurant website built as part of The Odin Project's
Full Stack JavaScript curriculum, focusing on JavaScript modules,
Webpack and dynamic DOM manipulation.

## ✨ Features

- Sri Lankan-inspired restaurant design
- Dynamic homepage with hero photography
- Interactive food menu with images and prices
- Contact information and opening hours
- Tab navigation without page reloads
- Active navigation indicators
- Responsive layout
- Lazy-loaded food images
- JavaScript-generated page content

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- ES6 Modules
- npm
- Webpack
- Webpack Dev Server
- Git & GitHub

## 📁 Project Structure

    restaurant-page/
    ├── src/
    │   ├── assets/
    │   ├── index.html
    │   ├── index.js
    │   ├── home.js
    │   ├── menu.js
    │   ├── contact.js
    │   └── style.css
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── webpack.config.js
    └── README.md

## 🧩 Application Architecture

| Module            | Responsibility                            |
| ----------------- | ----------------------------------------- |
| index.js          | Application entry point and tab switching |
| home.js           | Dynamic homepage rendering                |
| menu.js           | Food data and menu rendering              |
| contact.js        | Contact details and opening hours         |
| style.css         | Layout, styling and responsiveness        |
| webpack.config.js | Bundling and asset management             |

## 🚀 Getting Started

Clone the repository:

    git clone https://github.com/UpekaR/the-odin-project.git

Navigate to the project:

    cd the-odin-project/03-JavaScript/restaurant-page

Install dependencies:

    npm install

Start the development server:

    npx webpack serve

Open http://localhost:8080 in your browser.

## 📦 Production Build

    npx webpack --mode production

The bundled application will be generated in the dist directory.

## 📚 What I Learned

- Setting up and configuring Webpack
- Managing dependencies with npm
- Importing and exporting JavaScript modules
- Dynamically creating DOM elements
- Separating application responsibilities
- Rendering content from arrays of objects
- Implementing tab navigation
- Bundling CSS and image assets
- Managing development and production builds
- Using .gitignore to exclude generated files

## 🔮 Future Improvements

- Menu category filters
- Vegetarian and allergen indicators
- Interactive table reservation form
- Multilingual support
- Dark mode
- Online ordering interface

## 📝 Note

Ceylon & Spice is a fictional restaurant created for educational
and portfolio purposes.

## 🔗 Resources

- [The Odin Project — Restaurant Page](https://www.theodinproject.com/lessons/node-path-javascript-restaurant-page)
- [Webpack Documentation](https://webpack.js.org/)
- [MDN Web Docs](https://developer.mozilla.org/)

## 👩🏻‍💻 Author

**Upeka Rathnayaka**

Information Systems | Software Development | Cybersecurity

[GitHub](https://github.com/UpekaR)

---

Made with JavaScript, a little creativity and a generous amount of Ceylon spices. 🌶️
