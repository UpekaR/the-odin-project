import { HashMap } from "./HashMap.js";

export class HashSet {
    constructor() {
        this.map = new HashMap();
    }

    get capacity() {
        return this.map.capacity;
    }

    get loadFactor() {
        return this.map.loadFactor;
    }

    hash(key) {
        return this.map.hash(key);
    }

    // Add a unique key
    add(key) {
        this.map.set(key, true);
    }

    // Check whether a key exists
    has(key) {
        return this.map.has(key);
    }

    // Remove a key
    remove(key) {
        return this.map.remove(key);
    }

    // Count unique keys
    length() {
        return this.map.length();
    }

    // Remove all keys
    clear() {
        this.map.clear();
    }

    // Return all keys
    keys() {
        return this.map.keys();
    }
}