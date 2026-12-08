import { Node } from "./Node.js";

export class Tree {
    constructor(array = []) {
        this.root = this.buildTree(array);
    }

    // Sort values and remove duplicates
    buildTree(array) {
        const sorted = [...new Set(array)]
            .sort((a, b) => a - b);

        return this.buildBalancedTree(
            sorted,
            0,
            sorted.length - 1
        );
    }

    // Recursively build a balanced tree
    buildBalancedTree(array, start, end) {
        if (start > end) {
            return null;
        }

        const middle = Math.floor((start + end) / 2);
        const node = new Node(array[middle]);

        node.left = this.buildBalancedTree(
            array,
            start,
            middle - 1
        );

        node.right = this.buildBalancedTree(
            array,
            middle + 1,
            end
        );

        return node;
    }

    // Find a node by its value
    findNode(value) {
        let current = this.root;

        while (current !== null) {
            if (value === current.data) {
                return current;
            }

            if (value < current.data) {
                current = current.left;
            } else {
                current = current.right;
            }
        }

        return null;
    }

    // Check whether a value exists
    includes(value) {
        return this.findNode(value) !== null;
    }

    // Insert a new value
    insert(value) {
        this.root = this.insertNode(this.root, value);
    }

    insertNode(node, value) {
        if (node === null) {
            return new Node(value);
        }

        if (value < node.data) {
            node.left = this.insertNode(
                node.left,
                value
            );
        } else if (value > node.data) {
            node.right = this.insertNode(
                node.right,
                value
            );
        }

        return node;
    }

    // Delete a value
    deleteItem(value) {
        this.root = this.deleteNode(this.root, value);
    }

    deleteNode(node, value) {
        if (node === null) {
            return null;
        }

        if (value < node.data) {
            node.left = this.deleteNode(
                node.left,
                value
            );
        } else if (value > node.data) {
            node.right = this.deleteNode(
                node.right,
                value
            );
        } else {
            // No left child
            if (node.left === null) {
                return node.right;
            }

            // No right child
            if (node.right === null) {
                return node.left;
            }

            // Two children
            const successor = this.findMinimum(
                node.right
            );

            node.data = successor.data;

            node.right = this.deleteNode(
                node.right,
                successor.data
            );
        }

        return node;
    }

    // Find the smallest node in a subtree
    findMinimum(node) {
        let current = node;

        while (current.left !== null) {
            current = current.left;
        }

        return current;
    }

    // Validate traversal callbacks
    validateCallback(callback) {
        if (typeof callback !== "function") {
            throw new Error("A callback is required");
        }
    }

    // Breadth-first traversal
    levelOrderForEach(callback) {
        this.validateCallback(callback);

        if (this.root === null) {
            return;
        }

        const queue = [this.root];
        let index = 0;

        while (index < queue.length) {
            const node = queue[index];
            index++;

            callback(node.data);

            if (node.left !== null) {
                queue.push(node.left);
            }

            if (node.right !== null) {
                queue.push(node.right);
            }
        }
    }

    // Inorder: Left, Root, Right
    inOrderForEach(callback) {
        this.validateCallback(callback);

        function traverse(node) {
            if (node === null) {
                return;
            }

            traverse(node.left);
            callback(node.data);
            traverse(node.right);
        }

        traverse(this.root);
    }

    // Preorder: Root, Left, Right
    preOrderForEach(callback) {
        this.validateCallback(callback);

        function traverse(node) {
            if (node === null) {
                return;
            }

            callback(node.data);
            traverse(node.left);
            traverse(node.right);
        }

        traverse(this.root);
    }

    // Postorder: Left, Right, Root
    postOrderForEach(callback) {
        this.validateCallback(callback);

        function traverse(node) {
            if (node === null) {
                return;
            }

            traverse(node.left);
            traverse(node.right);
            callback(node.data);
        }

        traverse(this.root);
    }

    // Calculate the height of a subtree
    getNodeHeight(node) {
        if (node === null) {
            return -1;
        }

        return 1 + Math.max(
            this.getNodeHeight(node.left),
            this.getNodeHeight(node.right)
        );
    }

    // Return the height of a given value
    height(value) {
        const node = this.findNode(value);

        if (node === null) {
            return undefined;
        }

        return this.getNodeHeight(node);
    }

    // Return the depth of a given value
    depth(value) {
        let current = this.root;
        let depth = 0;

        while (current !== null) {
            if (value === current.data) {
                return depth;
            }

            if (value < current.data) {
                current = current.left;
            } else {
                current = current.right;
            }

            depth++;
        }

        return undefined;
    }

    // Check balance at every node
    isBalanced() {
        function checkBalance(node) {
            if (node === null) {
                return 0;
            }

            const leftHeight = checkBalance(node.left);

            if (leftHeight === -1) {
                return -1;
            }

            const rightHeight = checkBalance(node.right);

            if (rightHeight === -1) {
                return -1;
            }

            if (Math.abs(leftHeight - rightHeight) > 1) {
                return -1;
            }

            return 1 + Math.max(
                leftHeight,
                rightHeight
            );
        }

        return checkBalance(this.root) !== -1;
    }

    // Rebuild an unbalanced tree
    rebalance() {
        const values = [];

        this.inOrderForEach(value => {
            values.push(value);
        });

        this.root = this.buildBalancedTree(
            values,
            0,
            values.length - 1
        );
    }
}