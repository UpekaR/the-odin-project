// Select HTML elements

const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const numberButtons = document.querySelectorAll(".number");
const operatorButtons = document.querySelectorAll(".operator");

const clearButton = document.querySelector("#clear");
const equalsButton = document.querySelector("#equals");
const decimalButton = document.querySelector("#decimal");
const backspaceButton = document.querySelector("#backspace");
const signButton = document.querySelector("#sign");


// Calculator variables

let firstNumber = "";
let secondNumber = "";
let operator = "";

let currentInput = "0";
let waitingForNumber = false;
let resultDisplayed = false;


// Basic mathematical functions

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) {
        return "Nice try!";
    }

    return a / b;
}


// Perform an operation

function operate(operator, a, b) {
    a = Number(a);
    b = Number(b);

    switch (operator) {
        case "+":
            return add(a, b);

        case "-":
            return subtract(a, b);

        case "*":
            return multiply(a, b);

        case "/":
            return divide(a, b);
    }
}


// Update the display

function updateDisplay() {
    display.textContent = currentInput;

    decimalButton.disabled =
        !waitingForNumber &&
        !resultDisplayed &&
        currentInput.includes(".");
}


// Round long results

function formatResult(result) {
    if (typeof result === "string") {
        return result;
    }

    if (!Number.isFinite(result)) {
        return "Too big!";
    }

    return String(Number(result.toPrecision(10)));
}


// Enter a number

function inputNumber(number) {
    if (resultDisplayed) {
        clearCalculator();
    }

    if (waitingForNumber || currentInput === "0") {
        currentInput = number;
        waitingForNumber = false;
    } else if (currentInput.length < 12) {
        currentInput += number;
    }

    updateDisplay();
}


// Select an operator

function selectOperator(newOperator) {
    if (isNaN(Number(currentInput))) {
        return;
    }

    if (operator !== "" && !waitingForNumber) {
        calculate();
    }

    if (isNaN(Number(currentInput))) {
        return;
    }

    firstNumber = currentInput;
    operator = newOperator;

    expression.textContent = firstNumber + " " + operator;

    waitingForNumber = true;
    resultDisplayed = false;

    updateDisplay();
}


// Calculate the result

function calculate() {
    if (
        firstNumber === "" ||
        operator === "" ||
        waitingForNumber
    ) {
        return;
    }

    secondNumber = currentInput;

    const result = operate(
        operator,
        firstNumber,
        secondNumber
    );

    expression.textContent =
        firstNumber + " " +
        operator + " " +
        secondNumber + " =";

    currentInput = formatResult(result);

    firstNumber = "";
    secondNumber = "";
    operator = "";

    waitingForNumber = false;
    resultDisplayed = true;

    updateDisplay();
}


// Clear everything

function clearCalculator() {
    firstNumber = "";
    secondNumber = "";
    operator = "";

    currentInput = "0";

    waitingForNumber = false;
    resultDisplayed = false;

    expression.textContent = "";

    updateDisplay();
}


// Extra credit: decimal numbers

function inputDecimal() {
    if (resultDisplayed) {
        clearCalculator();
    }

    if (waitingForNumber) {
        currentInput = "0";
        waitingForNumber = false;
    }

    if (
        !currentInput.includes(".") &&
        currentInput.length < 12
    ) {
        currentInput += ".";
    }

    updateDisplay();
}


// Extra credit: backspace

function backspace() {
    if (waitingForNumber || resultDisplayed) {
        return;
    }

    currentInput = currentInput.slice(0, -1);

    if (currentInput === "" || currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}


// Change positive or negative sign

function changeSign() {
    if (isNaN(Number(currentInput))) {
        return;
    }

    if (waitingForNumber) {
        currentInput = "0";
        waitingForNumber = false;
    }

    if (currentInput !== "0") {
        if (currentInput.startsWith("-")) {
            currentInput = currentInput.slice(1);
        } else {
            currentInput = "-" + currentInput;
        }
    }

    updateDisplay();
}


// Number button events

numberButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        inputNumber(button.textContent);
    });
});


// Operator button events

operatorButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        selectOperator(button.dataset.operator);
    });
});


// Other button events

equalsButton.addEventListener("click", calculate);
clearButton.addEventListener("click", clearCalculator);
decimalButton.addEventListener("click", inputDecimal);
backspaceButton.addEventListener("click", backspace);
signButton.addEventListener("click", changeSign);


// Extra credit: keyboard support

document.addEventListener("keydown", function (event) {
    const key = event.key;

    if (key >= "0" && key <= "9" && key.length === 1) {
        inputNumber(key);
    } else if (["+", "-", "*", "/"].includes(key)) {
        selectOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === ".") {
        inputDecimal();
    } else if (key === "Backspace") {
        event.preventDefault();
        backspace();
    } else if (key === "Escape" || key.toLowerCase() === "c") {
        clearCalculator();
    }
});


// Initialize the calculator

updateDisplay();