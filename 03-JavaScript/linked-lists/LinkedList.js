import { Node } from "./Node.js";

export class LinkedList {
    constructor() {
        this.headNode = null;
        this.tailNode = null;
        this.length = 0;
    }

    // Add a node to the end
    append(value) {
        const newNode = new Node(value);

        if (this.headNode === null) {
            this.headNode = newNode;
            this.tailNode = newNode;
        } else {
            this.tailNode.nextNode = newNode;
            this.tailNode = newNode;
        }

        this.length++;
    }

    // Add a node to the beginning
    prepend(value) {
        const newNode = new Node(value, this.headNode);

        this.headNode = newNode;

        if (this.tailNode === null) {
            this.tailNode = newNode;
        }

        this.length++;
    }

    // Return the number of nodes
    size() {
        return this.length;
    }

    // Return the first value
    head() {
        return this.headNode?.value;
    }

    // Return the last value
    tail() {
        return this.tailNode?.value;
    }

    // Internal helper to find a node
    getNode(index) {
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= this.length
        ) {
            return undefined;
        }

        let current = this.headNode;

        for (let i = 0; i < index; i++) {
            current = current.nextNode;
        }

        return current;
    }

    // Return the value at an index
    at(index) {
        return this.getNode(index)?.value;
    }

    // Remove the first node
    pop() {
        if (this.headNode === null) {
            return undefined;
        }

        const removedValue = this.headNode.value;

        this.headNode = this.headNode.nextNode;
        this.length--;

        if (this.length === 0) {
            this.tailNode = null;
        }

        return removedValue;
    }

    // Check whether a value exists
    contains(value) {
        return this.findIndex(value) !== -1;
    }

    // Find the first matching index
    findIndex(value) {
        let current = this.headNode;
        let index = 0;

        while (current !== null) {
            if (current.value === value) {
                return index;
            }

            current = current.nextNode;
            index++;
        }

        return -1;
    }

    // Convert the list into a readable string
    toString() {
        if (this.headNode === null) {
            return "";
        }

        const values = [];
        let current = this.headNode;

        while (current !== null) {
            values.push(`( ${current.value} )`);
            current = current.nextNode;
        }

        return values.join(" -> ") + " -> null";
    }

    // Extra credit: Insert one or more values
    insertAt(index, ...values) {
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index > this.length
        ) {
            throw new RangeError("Index out of bounds");
        }

        if (values.length === 0) {
            return;
        }

        if (index === this.length) {
            for (const value of values) {
                this.append(value);
            }

            return;
        }

        if (index === 0) {
            for (let i = values.length - 1; i >= 0; i--) {
                this.prepend(values[i]);
            }

            return;
        }

        let previous = this.getNode(index - 1);
        const next = previous.nextNode;

        for (const value of values) {
            const newNode = new Node(value);

            previous.nextNode = newNode;
            previous = newNode;

            this.length++;
        }

        previous.nextNode = next;
    }

    // Extra credit: Remove a node at an index
    removeAt(index) {
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= this.length
        ) {
            throw new RangeError("Index out of bounds");
        }

        if (index === 0) {
            return this.pop();
        }

        const previous = this.getNode(index - 1);
        const removedNode = previous.nextNode;

        previous.nextNode = removedNode.nextNode;

        if (removedNode === this.tailNode) {
            this.tailNode = previous;
        }

        this.length--;

        return removedNode.value;
    }
}