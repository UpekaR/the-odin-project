import { Tree } from "./Tree.js";
import { prettyPrint } from "./prettyPrint.js";

// Generate random numbers below 100
function generateRandomArray(size = 15) {
    return Array.from(
        { length: size },
        () => Math.floor(Math.random() * 100)
    );
}

// Display all traversal orders
function showTraversals(tree) {
    const level = [];
    const pre = [];
    const post = [];
    const inorder = [];

    tree.levelOrderForEach(value => level.push(value));
    tree.preOrderForEach(value => pre.push(value));
    tree.postOrderForEach(value => post.push(value));
    tree.inOrderForEach(value => inorder.push(value));

    console.log("Level order:", level.join(", "));
    console.log("Preorder:", pre.join(", "));
    console.log("Postorder:", post.join(", "));
    console.log("Inorder:", inorder.join(", "));
}

// Step 1: Create a balanced tree
const numbers = generateRandomArray();
const tree = new Tree(numbers);

console.log("\n=== BINARY SEARCH TREE ===\n");
console.log("Original array:", numbers);

prettyPrint(tree.root);

// Step 2: Confirm balance
console.log("\nIs balanced:", tree.isBalanced());

// Step 3: Print traversals
console.log("\n--- Initial Traversals ---\n");
showTraversals(tree);

// Step 4: Unbalance the tree
console.log("\n--- Unbalancing the Tree ---\n");

const extraNumbers = [101, 110, 120, 130, 140, 150];

for (const number of extraNumbers) {
    tree.insert(number);
}

prettyPrint(tree.root);

// Step 5: Confirm imbalance
console.log("\nIs balanced:", tree.isBalanced());

// Step 6: Rebalance the tree
console.log("\n--- Rebalancing the Tree ---\n");

tree.rebalance();

prettyPrint(tree.root);

// Step 7: Confirm balance
console.log("\nIs balanced:", tree.isBalanced());

// Step 8: Print traversals again
console.log("\n--- Final Traversals ---\n");
showTraversals(tree);

// Additional operations
console.log("\n--- Additional Operations ---\n");

console.log("Includes 120:", tree.includes(120));
console.log("Includes 999:", tree.includes(999));

console.log("Height of root:", tree.height(tree.root.data));
console.log("Depth of root:", tree.depth(tree.root.data));

tree.deleteItem(120);

console.log("Includes 120 after deletion:", tree.includes(120));

console.log("\n=== FINAL TREE ===\n");

prettyPrint(tree.root);