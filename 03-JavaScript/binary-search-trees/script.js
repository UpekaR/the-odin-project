import { Tree } from "./Tree.js";

const defaultValues = [8, 4, 12, 2, 6, 10, 14];

const MAX_NODES = 50;
const SVG_NS = "http://www.w3.org/2000/svg";

let tree = new Tree(defaultValues);
let selectedValue = null;
let animationId = 0;

const svg = document.getElementById("tree-svg");
const nodeInput = document.getElementById("node-input");
const arrayInput = document.getElementById("array-input");

const statusMessage =
    document.getElementById("status-message");

const traversalResult =
    document.getElementById("traversal-result");

const traversalDescription =
    document.getElementById("traversal-description");

const operationHistory =
    document.getElementById("operation-history");

const traversalMethods = {
    levelOrderForEach: {
        name: "Level order",
        resultId: "level-result",
        description:
            "Breadth-first search visits each level from left to right."
    },

    preOrderForEach: {
        name: "Preorder",
        resultId: "pre-result",
        description:
            "Preorder visits the root first, followed by the left and right subtrees."
    },

    inOrderForEach: {
        name: "Inorder",
        resultId: "in-result",
        description:
            "Inorder visits the left subtree, root and right subtree, producing sorted values."
    },

    postOrderForEach: {
        name: "Postorder",
        resultId: "post-result",
        description:
            "Postorder visits both subtrees before visiting the root."
    }
};

// ------------------------------
// General helpers
// ------------------------------

function collectValues(method) {
    const values = [];

    tree[method](value => values.push(value));

    return values;
}

function getNodeCount() {
    return collectValues("inOrderForEach").length;
}

function readValue() {
    const raw = nodeInput.value.trim();
    const value = Number(raw);

    if (
        raw === "" ||
        !Number.isInteger(value) ||
        value < -9999 ||
        value > 9999
    ) {
        showStatus(
            "Enter a whole number between -9999 and 9999.",
            true
        );

        return null;
    }

    return value;
}

function showStatus(message, isError = false) {
    statusMessage.textContent = message;

    statusMessage.classList.toggle(
        "error",
        isError
    );
}

function addHistory(message) {
    const item = document.createElement("div");
    item.className = "history-item";

    const time = document.createElement("time");

    time.textContent = new Date().toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    );

    const text = document.createElement("span");
    text.textContent = message;

    item.append(time, text);

    operationHistory.prepend(item);

    // Keep the latest 50 operations
    while (operationHistory.children.length > 50) {
        operationHistory.lastElementChild.remove();
    }
}

function report(message, isError = false) {
    showStatus(message, isError);
    addHistory(message);
}

// ------------------------------
// SVG tree visualization
// ------------------------------

function createSvgElement(tag, attributes = {}) {
    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    for (const [name, value] of Object.entries(attributes)) {
        element.setAttribute(name, value);
    }

    return element;
}

function renderTree() {
    svg.replaceChildren();

    const count = getNodeCount();

    const height = tree.root
        ? tree.height(tree.root.data)
        : 0;

    const spacingX = 70;
    const spacingY = 90;

    const containerWidth =
        document.getElementById("tree-container").clientWidth;

    const width = Math.max(
        containerWidth,
        count * spacingX + 40,
        320
    );

    const svgHeight = Math.max(
        340,
        (height + 1) * spacingY + 40
    );

    svg.setAttribute("width", width);
    svg.setAttribute("height", svgHeight);

    svg.setAttribute(
        "viewBox",
        `0 0 ${width} ${svgHeight}`
    );

    if (!tree.root) {
        const message = createSvgElement("text", {
            x: width / 2,
            y: svgHeight / 2,
            class: "empty-tree"
        });

        message.textContent =
            "Your tree is empty. Insert a value to begin.";

        svg.appendChild(message);

        return;
    }

    const positions = new Map();

    let index = 0;

    const startX =
        (width - (count - 1) * spacingX) / 2;

    // Assign positions using inorder traversal
    function calculatePositions(node, depth = 0) {
        if (!node) {
            return;
        }

        calculatePositions(node.left, depth + 1);

        positions.set(node, {
            x: startX + index * spacingX,
            y: 50 + depth * spacingY
        });

        index++;

        calculatePositions(node.right, depth + 1);
    }

    calculatePositions(tree.root);

    // Draw connecting edges
    for (const [node, position] of positions) {
        for (const child of [node.left, node.right]) {
            if (!child) {
                continue;
            }

            const childPosition = positions.get(child);

            const edge = createSvgElement("line", {
                x1: position.x,
                y1: position.y,
                x2: childPosition.x,
                y2: childPosition.y,
                class: "tree-edge"
            });

            svg.appendChild(edge);
        }
    }

    // Draw individual nodes
    for (const [node, position] of positions) {
        const group = createSvgElement("g", {
            class: "tree-node",
            "data-value": node.data,
            tabindex: "0",
            role: "button",
            "aria-label": `Inspect node ${node.data}`
        });

        if (node === tree.root) {
            group.classList.add("root");
        }

        if (node.data === selectedValue) {
            group.classList.add("selected");
        }

        const circle = createSvgElement("circle", {
            cx: position.x,
            cy: position.y,
            r: 23
        });

        const text = createSvgElement("text", {
            x: position.x,
            y: position.y
        });

        text.textContent = node.data;

        group.append(circle, text);

        group.addEventListener("click", () => {
            inspectNode(node.data);
        });

        group.addEventListener("keydown", event => {
            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();

                inspectNode(node.data);
            }
        });

        svg.appendChild(group);
    }
}

// ------------------------------
// Dashboard updates
// ------------------------------

function updateStats() {
    document.getElementById("node-count").textContent =
        getNodeCount();

    document.getElementById("tree-height").textContent =
        tree.root ? tree.height(tree.root.data) : "—";

    document.getElementById("root-value").textContent =
        tree.root ? tree.root.data : "—";

    const balanceStatus =
        document.getElementById("balance-status");

    const balanced = tree.isBalanced();

    balanceStatus.textContent =
        balanced ? "Balanced" : "Unbalanced";

    balanceStatus.classList.toggle(
        "unbalanced",
        !balanced
    );
}

function updateTraversalResults() {
    for (const [method, details] of Object.entries(
        traversalMethods
    )) {
        const values = collectValues(method);

        document.getElementById(
            details.resultId
        ).textContent = values.length
            ? values.join(" → ")
            : "Empty tree";
    }
}

function updateInspector() {
    const node = selectedValue === null
        ? null
        : tree.findNode(selectedValue);

    document.getElementById("inspect-value").textContent =
        node?.data ?? "—";

    document.getElementById("inspect-height").textContent =
        node ? tree.height(node.data) : "—";

    document.getElementById("inspect-depth").textContent =
        node ? tree.depth(node.data) : "—";

    document.getElementById("inspect-left").textContent =
        node?.left?.data ?? "—";

    document.getElementById("inspect-right").textContent =
        node?.right?.data ?? "—";
}

function refresh() {
    renderTree();
    updateStats();
    updateTraversalResults();
    updateInspector();
}

// ------------------------------
// Tree operations
// ------------------------------

function insertValue() {
    const value = readValue();

    if (value === null) {
        return;
    }

    if (tree.includes(value)) {
        report(`Duplicate value ${value} ignored.`, true);
        return;
    }

    if (getNodeCount() >= MAX_NODES) {
        showStatus(
            `The visualizer supports up to ${MAX_NODES} nodes.`,
            true
        );

        return;
    }

    stopTraversal();

    tree.insert(value);
    selectedValue = value;

    refresh();

    report(`Inserted ${value} successfully.`);

    nodeInput.value = "";
}

function deleteValue() {
    const value = readValue();

    if (value === null) {
        return;
    }

    if (!tree.includes(value)) {
        report(`Value ${value} was not found.`, true);
        return;
    }

    stopTraversal();

    tree.deleteItem(value);

    selectedValue = null;

    refresh();

    report(`Deleted ${value} successfully.`);

    nodeInput.value = "";
}

function searchValue() {
    const value = readValue();

    if (value === null) {
        return;
    }

    stopTraversal();

    const found = tree.includes(value);

    selectedValue = found ? value : null;

    refresh();

    if (found) {
        report(
            `Found ${value} at depth ${tree.depth(value)}.`
        );
    } else {
        report(`Value ${value} was not found.`, true);
    }
}

function inspectNode(value) {
    stopTraversal();

    selectedValue = value;

    nodeInput.value = value;

    refresh();

    showStatus(
        `Node ${value} — Height: ${tree.height(value)}, Depth: ${tree.depth(value)}`
    );
}

// ------------------------------
// Tree management
// ------------------------------

function replaceTree(values, message) {
    stopTraversal();

    tree = new Tree(values);
    selectedValue = null;

    refresh();

    report(message);
}

function buildCustomTree() {
    const raw = arrayInput.value.trim();

    if (!raw) {
        showStatus(
            "Enter comma-separated numbers first.",
            true
        );

        return;
    }

    const parts = raw.split(",");

    const valid = parts.every(part => {
        const value = Number(part.trim());

        return (
            part.trim() !== "" &&
            Number.isInteger(value) &&
            value >= -9999 &&
            value <= 9999
        );
    });

    if (!valid) {
        showStatus(
            "Use comma-separated whole numbers between -9999 and 9999.",
            true
        );

        return;
    }

    const values = parts.map(part => Number(part.trim()));

    const uniqueValues = [...new Set(values)];

    if (uniqueValues.length > MAX_NODES) {
        showStatus(
            `Use a maximum of ${MAX_NODES} unique values.`,
            true
        );

        return;
    }

    replaceTree(
        uniqueValues,
        `Built a balanced tree with ${uniqueValues.length} unique values.`
    );

    arrayInput.value = "";
}

function generateRandomTree() {
    const values = Array.from(
        { length: 15 },
        () => Math.floor(Math.random() * 100)
    );

    replaceTree(
        values,
        "Generated a balanced tree using random numbers below 100."
    );
}

function unbalanceTree() {
    const values = collectValues("inOrderForEach");

    if (values.length + 6 > MAX_NODES) {
        showStatus(
            "Not enough space to add six more nodes.",
            true
        );

        return;
    }

    const maximum = Math.max(100, ...values);

    if (maximum + 6 > 9999) {
        showStatus(
            "Cannot add larger values within the supported range.",
            true
        );

        return;
    }

    stopTraversal();

    const added = [];

    for (let i = 1; i <= 6; i++) {
        const value = maximum + i;

        tree.insert(value);

        added.push(value);
    }

    selectedValue = null;

    refresh();

    report(
        `Inserted ${added.join(", ")}. Tree is now ${
            tree.isBalanced() ? "balanced" : "unbalanced"
        }.`
    );
}

function rebalanceTree() {
    if (!tree.root) {
        showStatus("The tree is empty.", true);
        return;
    }

    stopTraversal();

    const oldHeight = tree.height(tree.root.data);

    tree.rebalance();

    selectedValue = null;

    refresh();

    const newHeight = tree.height(tree.root.data);

    report(
        `Tree rebalanced. Height changed from ${oldHeight} to ${newHeight}.`
    );
}

// ------------------------------
// Traversal animation
// ------------------------------

function delay(milliseconds) {
    return new Promise(resolve => {
        setTimeout(resolve, milliseconds);
    });
}

function stopTraversal() {
    animationId++;

    svg.querySelectorAll(".tree-node").forEach(node => {
        node.classList.remove("visited", "current");
    });

    document.querySelectorAll(
        "[data-traversal]"
    ).forEach(button => {
        button.classList.remove("active");
    });

    traversalResult.replaceChildren();

    traversalDescription.textContent =
        "Select a traversal algorithm to begin.";
}

async function animateTraversal(method) {
    stopTraversal();

    if (!tree.root) {
        showStatus("The tree is empty.", true);
        return;
    }

    const currentAnimation = animationId;

    selectedValue = null;

    refresh();

    const values = collectValues(method);
    const details = traversalMethods[method];

    traversalDescription.textContent =
        details.description;

    document.querySelector(
        `[data-traversal="${method}"]`
    ).classList.add("active");

    showStatus(`${details.name} traversal in progress...`);

    for (const value of values) {
        if (currentAnimation !== animationId) {
            return;
        }

        svg.querySelectorAll(
            ".tree-node.current"
        ).forEach(node => {
            node.classList.remove("current");
        });

        traversalResult.querySelectorAll(
            ".current"
        ).forEach(chip => {
            chip.classList.remove("current");
        });

        const node = svg.querySelector(
            `[data-value="${value}"]`
        );

        if (node) {
            node.classList.add("visited", "current");
        }

        const chip = document.createElement("span");

        chip.className = "traversal-chip current";
        chip.textContent = value;

        traversalResult.appendChild(chip);

        const speed = Number(
            document.getElementById("speed-input").value
        );

        await delay(1100 - speed);
    }

    if (currentAnimation !== animationId) {
        return;
    }

    svg.querySelectorAll(
        ".tree-node.current"
    ).forEach(node => {
        node.classList.remove("current");
    });

    traversalResult.querySelectorAll(
        ".current"
    ).forEach(chip => {
        chip.classList.remove("current");
    });

    report(
        `${details.name} traversal completed. Visited ${values.length} nodes.`
    );
}

// ------------------------------
// Event listeners
// ------------------------------

document.getElementById("insert-btn")
    .addEventListener("click", insertValue);

document.getElementById("delete-btn")
    .addEventListener("click", deleteValue);

document.getElementById("search-btn")
    .addEventListener("click", searchValue);

document.getElementById("inspect-btn")
    .addEventListener("click", searchValue);

document.getElementById("build-btn")
    .addEventListener("click", buildCustomTree);

document.getElementById("random-btn")
    .addEventListener("click", generateRandomTree);

document.getElementById("unbalance-btn")
    .addEventListener("click", unbalanceTree);

document.getElementById("rebalance-btn")
    .addEventListener("click", rebalanceTree);

document.getElementById("reset-btn")
    .addEventListener("click", () => {
        replaceTree(
            defaultValues,
            "Tree reset to its original state."
        );
    });

document.getElementById("clear-btn")
    .addEventListener("click", () => {
        replaceTree([], "All nodes removed.");
    });

document.getElementById("stop-btn")
    .addEventListener("click", () => {
        stopTraversal();

        showStatus("Traversal animation stopped.");
    });

document.getElementById("clear-history-btn")
    .addEventListener("click", () => {
        operationHistory.replaceChildren();
    });

document.querySelectorAll(
    "[data-traversal]"
).forEach(button => {
    button.addEventListener("click", () => {
        animateTraversal(button.dataset.traversal);
    });
});

nodeInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        insertValue();
    }
});

arrayInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        buildCustomTree();
    }
});

window.addEventListener("resize", () => {
    stopTraversal();
    renderTree();
});

// ------------------------------
// Initialize application
// ------------------------------

refresh();

addHistory("TreeLab initialized with a balanced tree.");