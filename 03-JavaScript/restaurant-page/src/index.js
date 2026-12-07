import "./style.css";
import loadHome from "./home.js";
import loadMenu from "./menu.js";
import loadContact from "./contact.js";

const content = document.querySelector("#content");

const homeBtn = document.querySelector("#home-btn");
const menuBtn = document.querySelector("#menu-btn");
const contactBtn = document.querySelector("#contact-btn");

function switchTab(loadPage, activeButton) {
    content.replaceChildren();

    document.querySelectorAll("nav button").forEach(button => {
        button.classList.remove("active");
    });

    activeButton.classList.add("active");

    loadPage();
}

homeBtn.addEventListener("click", () => {
    switchTab(loadHome, homeBtn);
});

menuBtn.addEventListener("click", () => {
    switchTab(loadMenu, menuBtn);
});

contactBtn.addEventListener("click", () => {
    switchTab(loadContact, contactBtn);
});

switchTab(loadHome, homeBtn);