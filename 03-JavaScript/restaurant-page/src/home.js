
import heroImage from "./assets/hero.jpg";

export default function loadHome() {
    const content = document.querySelector("#content");

    const home = document.createElement("div");
    home.classList.add("home");

    home.style.backgroundImage = `
        linear-gradient(
            rgba(0, 0, 0, 0.55),
            rgba(0, 0, 0, 0.55)
        ),
        url("${heroImage}")
    `;

    const heading = document.createElement("h1");
    heading.textContent = "Ceylon & Spice";

    const tagline = document.createElement("h2");
    tagline.textContent = "A little taste of paradise.";

    const description = document.createElement("p");
    description.textContent =
        "Discover authentic flavours, aromatic spices and the warmth of Sri Lankan hospitality.";

    const button = document.createElement("button");
    button.classList.add("explore-btn");
    button.textContent = "Explore Our Menu";

    button.addEventListener("click", () => {
        document.querySelector("#menu-btn").click();
    });

    home.append(heading, tagline, description, button);
    content.appendChild(home);
}
