const container = document.querySelector("#container");
const resizeButton = document.querySelector("#resize");
const clearButton = document.querySelector("#clear");
const blackButton = document.querySelector("#black");
const rainbowButton = document.querySelector("#rainbow");
const shadeButton = document.querySelector("#shade");
const gridSize = document.querySelector("#grid-size");

let size = 16;
let mode = "black";

// Create the grid
function createGrid(size) {
    container.innerHTML = "";

    for (let i = 0; i < size * size; i++) {
        const square = document.createElement("div");

        square.classList.add("square");

        square.style.width = 100 / size + "%";
        square.style.height = 100 / size + "%";

        let darkness = 0;

        square.addEventListener("mouseenter", function () {
            if (mode === "black") {
                square.style.backgroundColor = "black";
                darkness = 1;
            } else if (mode === "rainbow") {
                square.style.backgroundColor = getRandomColor();
                darkness = 0;
            } else if (mode === "shade") {
                darkness = Math.min(darkness + 0.1, 1);
                square.style.backgroundColor =
                    "rgba(0, 0, 0, " + darkness + ")";
            }
        });

        container.appendChild(square);
    }

    gridSize.textContent = size + " × " + size + " Grid";
}

// Generate a random RGB color
function getRandomColor() {
    const red = Math.floor(Math.random() * 256);
    const green = Math.floor(Math.random() * 256);
    const blue = Math.floor(Math.random() * 256);

    return "rgb(" + red + ", " + green + ", " + blue + ")";
}

// Change drawing mode
function changeMode(newMode, button) {
    mode = newMode;

    blackButton.classList.remove("active");
    rainbowButton.classList.remove("active");
    shadeButton.classList.remove("active");

    button.classList.add("active");
}

// Change grid size
resizeButton.addEventListener("click", function () {
    const input = prompt("Enter the number of squares per side (1-100):");

    if (input === null) {
        return;
    }

    const newSize = Number(input);

    if (!Number.isInteger(newSize) || newSize < 1 || newSize > 100) {
        alert("Please enter a whole number between 1 and 100.");
        return;
    }

    size = newSize;
    createGrid(size);
});

// Clear the sketchpad
clearButton.addEventListener("click", function () {
    createGrid(size);
});

// Drawing modes
blackButton.addEventListener("click", function () {
    changeMode("black", blackButton);
});

rainbowButton.addEventListener("click", function () {
    changeMode("rainbow", rainbowButton);
});

shadeButton.addEventListener("click", function () {
    changeMode("shade", shadeButton);
});

// Start with a 16 x 16 grid
createGrid(size);
changeMode("black", blackButton);