export default function loadContact() {
    const content = document.querySelector("#content");

    const contact = document.createElement("div");
    contact.classList.add("contact");

    const heading = document.createElement("h1");
    heading.textContent = "Visit Us";

    const description = document.createElement("p");
    description.textContent =
        "Good food, warm hospitality and a little taste of home.";

    const location = document.createElement("p");
    location.textContent = "📍 Riga, Latvia";

    const email = document.createElement("p");
    email.textContent = "✉️ hello@ceylonandspice.example";

    const hoursHeading = document.createElement("h2");
    hoursHeading.textContent = "Opening Hours";

    const weekdays = document.createElement("p");
    weekdays.textContent = "Monday – Thursday: 12:00 – 22:00";

    const weekends = document.createElement("p");
    weekends.textContent = "Friday – Sunday: 12:00 – 23:00";

    contact.append(
        heading,
        description,
        location,
        email,
        hoursHeading,
        weekdays,
        weekends
    );

    content.appendChild(contact);
}