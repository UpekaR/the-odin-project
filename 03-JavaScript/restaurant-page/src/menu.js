
import kottuImage from "./assets/kottu.jpg";
import riceImage from "./assets/rice-curry.jpg";
import hoppersImage from "./assets/hoppers.jpg";
import chickenImage from "./assets/devilled-chicken.jpg";
import dessertImage from "./assets/watalappam.jpg";
import teaImage from "./assets/ceylon-tea.jpg";

const dishes = [
    {
        name: "Chicken Kottu",
        description: "Chopped roti with chicken, vegetables and spices.",
        price: 12.90,
        image: kottuImage
    },
    {
        name: "Rice & Curry",
        description: "Traditional Sri Lankan rice with assorted curries.",
        price: 14.90,
        image: riceImage
    },
    {
        name: "Egg Hoppers",
        description: "Crispy coconut pancakes with egg and sambol.",
        price: 8.90,
        image: hoppersImage
    },
    {
        name: "Devilled Chicken",
        description: "Spicy chicken with peppers, onions and chilli sauce.",
        price: 13.90,
        image: chickenImage
    },
    {
        name: "Watalappam",
        description: "Traditional coconut and jaggery custard.",
        price: 6.50,
        image: dessertImage
    },
    {
        name: "Ceylon Tea",
        description: "Authentic Sri Lankan black tea.",
        price: 3.50,
        image: teaImage
    }
];

export default function loadMenu() {
    const content = document.querySelector("#content");

    const menu = document.createElement("div");
    menu.classList.add("menu");

    const heading = document.createElement("h1");
    heading.textContent = "Our Menu";

    const menuGrid = document.createElement("div");
    menuGrid.classList.add("menu-grid");

    dishes.forEach(dish => {
        const card = document.createElement("div");
        card.classList.add("menu-card");

        const image = document.createElement("img");
        image.src = dish.image;
        image.alt = dish.name;
        image.loading = "lazy";

        const details = document.createElement("div");
        details.classList.add("dish-details");

        const name = document.createElement("h2");
        name.textContent = dish.name;

        const description = document.createElement("p");
        description.textContent = dish.description;

        const price = document.createElement("span");
        price.classList.add("price");
        price.textContent = `€${dish.price.toFixed(2)}`;

        details.append(name, description, price);
        card.append(image, details);

        menuGrid.appendChild(card);
    });

    menu.append(heading, menuGrid);
    content.appendChild(menu);
}
