import assert from "node:assert/strict";
import { Node } from "./Node.js";
import { Tree } from "./Tree.js";

let passed = 0;

function test(name, callback) {
    callback();
    passed++;

    console.log(`PASS: ${name}`);
}

function createTree() {
    return new Tree([8, 4, 12, 2, 6, 10, 14]);
}

function collect(tree, method) {
    const result = [];

    tree[method](value => result.push(value));

    return result;
}

// Node and tree initialization

test("Node stores data", () => {
    assert.equal(new Node(10).data, 10);
});

test("Node children are initially null", () => {
    const node = new Node(10);

    assert.equal(node.left, null);
    assert.equal(node.right, null);
});

test("Empty tree has a null root", () => {
    assert.equal(new Tree().root, null);
});

test("Build a balanced tree", () => {
    const tree = createTree();

    assert.equal(tree.root.data, 8);
    assert.equal(tree.isBalanced(), true);
});

test("Sort unsorted input", () => {
    const tree = new Tree([5, 1, 9, 3, 7]);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [1, 3, 5, 7, 9]
    );
});

test("Remove duplicate values", () => {
    const tree = new Tree([5, 3, 5, 1, 3, 1]);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [1, 3, 5]
    );
});

test("Original array remains unchanged", () => {
    const array = [5, 1, 3, 1];

    new Tree(array);

    assert.deepEqual(array, [5, 1, 3, 1]);
});

// Includes

test("Find an existing value", () => {
    assert.equal(createTree().includes(6), true);
});

test("Missing value returns false", () => {
    assert.equal(createTree().includes(99), false);
});

test("Search an empty tree", () => {
    assert.equal(new Tree().includes(5), false);
});

// Insertion

test("Insert a smaller value", () => {
    const tree = createTree();

    tree.insert(1);

    assert.equal(tree.includes(1), true);
    assert.equal(tree.root.left.left.left.data, 1);
});

test("Insert a larger value", () => {
    const tree = createTree();

    tree.insert(20);

    assert.equal(tree.includes(20), true);
    assert.equal(tree.root.right.right.right.data, 20);
});

test("Ignore duplicate insertion", () => {
    const tree = createTree();

    tree.insert(8);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [2, 4, 6, 8, 10, 12, 14]
    );
});

test("Insert into an empty tree", () => {
    const tree = new Tree();

    tree.insert(10);

    assert.equal(tree.root.data, 10);
});

// Deletion

test("Delete a leaf node", () => {
    const tree = createTree();

    tree.deleteItem(2);

    assert.equal(tree.includes(2), false);
    assert.equal(tree.root.left.left, null);
});

test("Delete node with one left child", () => {
    const tree = createTree();

    tree.insert(1);
    tree.deleteItem(2);

    assert.equal(tree.root.left.left.data, 1);
    assert.equal(tree.includes(2), false);
});

test("Delete node with one right child", () => {
    const tree = createTree();

    tree.insert(15);
    tree.deleteItem(14);

    assert.equal(tree.root.right.right.data, 15);
    assert.equal(tree.includes(14), false);
});

test("Delete node with two children", () => {
    const tree = createTree();

    tree.deleteItem(4);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [2, 6, 8, 10, 12, 14]
    );
});

test("Delete the root node", () => {
    const tree = createTree();

    tree.deleteItem(8);

    assert.equal(tree.root.data, 10);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [2, 4, 6, 10, 12, 14]
    );
});

test("Ignore deletion of missing value", () => {
    const tree = createTree();

    tree.deleteItem(999);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        [2, 4, 6, 8, 10, 12, 14]
    );
});

test("Delete the only node", () => {
    const tree = new Tree([5]);

    tree.deleteItem(5);

    assert.equal(tree.root, null);
});

test("Delete from an empty tree", () => {
    const tree = new Tree();

    tree.deleteItem(5);

    assert.equal(tree.root, null);
});

// Traversals

test("Level-order traversal", () => {
    assert.deepEqual(
        collect(createTree(), "levelOrderForEach"),
        [8, 4, 12, 2, 6, 10, 14]
    );
});

test("Inorder traversal", () => {
    assert.deepEqual(
        collect(createTree(), "inOrderForEach"),
        [2, 4, 6, 8, 10, 12, 14]
    );
});

test("Preorder traversal", () => {
    assert.deepEqual(
        collect(createTree(), "preOrderForEach"),
        [8, 4, 2, 6, 12, 10, 14]
    );
});

test("Postorder traversal", () => {
    assert.deepEqual(
        collect(createTree(), "postOrderForEach"),
        [2, 6, 4, 10, 14, 12, 8]
    );
});

test("Empty tree traversals", () => {
    const tree = new Tree();

    const methods = [
        "levelOrderForEach",
        "inOrderForEach",
        "preOrderForEach",
        "postOrderForEach"
    ];

    for (const method of methods) {
        assert.deepEqual(collect(tree, method), []);
    }
});

test("Traversal requires a callback", () => {
    const tree = createTree();

    assert.throws(() => tree.levelOrderForEach());
    assert.throws(() => tree.inOrderForEach());
    assert.throws(() => tree.preOrderForEach());
    assert.throws(() => tree.postOrderForEach());
});

// Height

test("Height of root", () => {
    assert.equal(createTree().height(8), 2);
});

test("Height of internal node", () => {
    assert.equal(createTree().height(4), 1);
});

test("Height of leaf node", () => {
    assert.equal(createTree().height(2), 0);
});

test("Height of missing value", () => {
    assert.equal(createTree().height(99), undefined);
});

// Depth

test("Depth of root", () => {
    assert.equal(createTree().depth(8), 0);
});

test("Depth of internal node", () => {
    assert.equal(createTree().depth(4), 1);
});

test("Depth of leaf node", () => {
    assert.equal(createTree().depth(14), 2);
});

test("Depth of missing value", () => {
    assert.equal(createTree().depth(99), undefined);
});

// Balance and rebalancing

test("Empty tree is balanced", () => {
    assert.equal(new Tree().isBalanced(), true);
});

test("Detect an unbalanced tree", () => {
    const tree = createTree();

    tree.insert(20);
    tree.insert(30);
    tree.insert(40);

    assert.equal(tree.isBalanced(), false);
});

test("Detect imbalance below the root", () => {
    const tree = new Tree([10]);

    for (const value of [5, 4, 3, 15, 16, 17]) {
        tree.insert(value);
    }

    assert.equal(
        tree.getNodeHeight(tree.root.left),
        tree.getNodeHeight(tree.root.right)
    );

    assert.equal(tree.isBalanced(), false);
});

test("Rebalance and preserve all values", () => {
    const tree = createTree();

    tree.insert(20);
    tree.insert(30);
    tree.insert(40);

    const before = collect(tree, "inOrderForEach");

    tree.rebalance();

    assert.equal(tree.isBalanced(), true);

    assert.deepEqual(
        collect(tree, "inOrderForEach"),
        before
    );
});

console.log(`\nAll ${passed} tests passed!`);
