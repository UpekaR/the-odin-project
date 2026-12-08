import assert from "node:assert/strict";
import { HashMap } from "./HashMap.js";
import { HashSet } from "./HashSet.js";

let passed = 0;

function test(name, callback) {
    callback();
    passed++;

    console.log(`PASS: ${name}`);
}

function createMap(count = 0) {
    const map = new HashMap();

    for (let i = 0; i < count; i++) {
        map.set(`key${i}`, i);
    }

    return map;
}

// Initialization

test("Initial capacity", () => {
    assert.equal(createMap().capacity, 16);
});

test("Initial load factor", () => {
    assert.equal(createMap().loadFactor, 0.75);
});

test("Empty HashMap length", () => {
    assert.equal(createMap().length(), 0);
});

test("Independent buckets", () => {
    const map = createMap();

    assert.notEqual(map.buckets[0], map.buckets[1]);
});

// Hashing

test("Hash returns a valid index", () => {
    const map = createMap();
    const index = map.hash("apple");

    assert.ok(index >= 0 && index < map.capacity);
});

test("Consistent hashing", () => {
    const map = createMap();

    assert.equal(map.hash("apple"), map.hash("apple"));
});

test("Hash very long key", () => {
    const map = createMap();
    const index = map.hash("a".repeat(10000));

    assert.ok(Number.isInteger(index));
    assert.ok(index >= 0 && index < map.capacity);
});

test("Reject non-string keys", () => {
    assert.throws(
        () => createMap().hash(123),
        TypeError
    );
});

test("Reject out-of-bounds bucket access", () => {
    const map = createMap();

    assert.throws(() => map.getBucket(-1), Error);
    assert.throws(() => map.getBucket(16), Error);
});

// Set and Get

test("Store and retrieve a value", () => {
    const map = createMap();

    map.set("apple", "red");

    assert.equal(map.get("apple"), "red");
});

test("Update existing key", () => {
    const map = createMap();

    map.set("apple", "red");
    map.set("apple", "green");

    assert.equal(map.get("apple"), "green");
    assert.equal(map.length(), 1);
});

test("Retrieve missing key", () => {
    assert.equal(
        createMap().get("missing"),
        undefined
    );
});

test("Store an empty string key", () => {
    const map = createMap();

    map.set("", "empty");

    assert.equal(map.get(""), "empty");
});

test("Store different value types", () => {
    const map = createMap();

    map.set("zero", 0);
    map.set("false", false);
    map.set("null", null);
    map.set("undefined", undefined);

    assert.equal(map.get("zero"), 0);
    assert.equal(map.get("false"), false);
    assert.equal(map.get("null"), null);
    assert.equal(map.get("undefined"), undefined);
    assert.equal(map.length(), 4);
});

// Collisions

test("Detect matching hash indices", () => {
    const map = createMap();

    assert.equal(map.hash("Aa"), map.hash("BB"));
});

test("Preserve colliding keys", () => {
    const map = createMap();

    map.set("Aa", 1);
    map.set("BB", 2);

    assert.equal(map.get("Aa"), 1);
    assert.equal(map.get("BB"), 2);
    assert.equal(map.length(), 2);
});

test("Update one colliding key", () => {
    const map = createMap();

    map.set("Aa", 1);
    map.set("BB", 2);
    map.set("Aa", 10);

    assert.equal(map.get("Aa"), 10);
    assert.equal(map.get("BB"), 2);
});

test("Remove one colliding key", () => {
    const map = createMap();

    map.set("Aa", 1);
    map.set("BB", 2);

    assert.equal(map.remove("Aa"), true);
    assert.equal(map.has("Aa"), false);
    assert.equal(map.get("BB"), 2);
});

// Has

test("Has existing key", () => {
    const map = createMap(1);

    assert.equal(map.has("key0"), true);
});

test("Has missing key", () => {
    assert.equal(createMap().has("missing"), false);
});

test("Has key with undefined value", () => {
    const map = createMap();

    map.set("key", undefined);

    assert.equal(map.has("key"), true);
});

// Remove

test("Remove existing key", () => {
    const map = createMap(3);

    assert.equal(map.remove("key1"), true);
    assert.equal(map.length(), 2);
    assert.equal(map.has("key1"), false);
});

test("Remove missing key", () => {
    const map = createMap(3);

    assert.equal(map.remove("missing"), false);
    assert.equal(map.length(), 3);
});

test("Remove from empty map", () => {
    assert.equal(createMap().remove("key"), false);
});

// Collections

test("Return all keys", () => {
    const map = createMap(3);

    assert.deepEqual(
        map.keys().sort(),
        ["key0", "key1", "key2"]
    );
});

test("Return all values", () => {
    const map = createMap(3);

    assert.deepEqual(
        map.values().sort((a, b) => a - b),
        [0, 1, 2]
    );
});

test("Return all entries", () => {
    const map = createMap(2);

    assert.deepEqual(
        map.entries().sort(),
        [["key0", 0], ["key1", 1]]
    );
});

test("Empty collections", () => {
    const map = createMap();

    assert.deepEqual(map.keys(), []);
    assert.deepEqual(map.values(), []);
    assert.deepEqual(map.entries(), []);
});

// Automatic resizing

test("Load level at twelve entries", () => {
    const map = createMap(12);

    assert.equal(map.getLoadLevel(), 0.75);
    assert.equal(map.capacity, 16);
});

test("Update does not trigger resizing", () => {
    const map = createMap(12);

    map.set("key0", 100);

    assert.equal(map.capacity, 16);
    assert.equal(map.length(), 12);
});

test("Thirteenth entry doubles capacity", () => {
    const map = createMap(13);

    assert.equal(map.capacity, 32);
    assert.equal(map.length(), 13);
});

test("Load level after resizing", () => {
    const map = createMap(13);

    assert.equal(map.getLoadLevel(), 13 / 32);
});

test("Preserve all entries after resizing", () => {
    const map = createMap(13);

    for (let i = 0; i < 13; i++) {
        assert.equal(map.get(`key${i}`), i);
    }
});

test("Update after resizing", () => {
    const map = createMap(13);

    map.set("key0", 999);

    assert.equal(map.get("key0"), 999);
    assert.equal(map.length(), 13);
    assert.equal(map.capacity, 32);
});

test("Multiple capacity expansions", () => {
    const map = createMap(100);

    assert.equal(map.capacity, 256);
    assert.equal(map.length(), 100);

    for (let i = 0; i < 100; i++) {
        assert.equal(map.get(`key${i}`), i);
    }
});

test("Remove after resizing", () => {
    const map = createMap(13);

    assert.equal(map.remove("key5"), true);
    assert.equal(map.has("key5"), false);
    assert.equal(map.length(), 12);
});

// Clear

test("Clear all entries", () => {
    const map = createMap(20);

    map.clear();

    assert.equal(map.length(), 0);
    assert.deepEqual(map.entries(), []);
});

test("Clear preserves capacity", () => {
    const map = createMap(20);

    map.clear();

    assert.equal(map.capacity, 32);
});

test("Reuse map after clearing", () => {
    const map = createMap(20);

    map.clear();
    map.set("new", "value");

    assert.equal(map.length(), 1);
    assert.equal(map.get("new"), "value");
});

// Extra Credit: HashSet

test("HashSet initial length", () => {
    assert.equal(new HashSet().length(), 0);
});

test("HashSet adds unique keys", () => {
    const set = new HashSet();

    set.add("JavaScript");
    set.add("Python");

    assert.equal(set.length(), 2);
});

test("HashSet ignores duplicate keys", () => {
    const set = new HashSet();

    set.add("JavaScript");
    set.add("JavaScript");

    assert.equal(set.length(), 1);
});

test("HashSet checks membership", () => {
    const set = new HashSet();

    set.add("Python");

    assert.equal(set.has("Python"), true);
    assert.equal(set.has("Java"), false);
});

test("HashSet removes keys", () => {
    const set = new HashSet();

    set.add("Python");

    assert.equal(set.remove("Python"), true);
    assert.equal(set.has("Python"), false);
    assert.equal(set.length(), 0);
});

test("HashSet returns all keys", () => {
    const set = new HashSet();

    set.add("Python");
    set.add("JavaScript");

    assert.deepEqual(
        set.keys().sort(),
        ["JavaScript", "Python"]
    );
});

test("HashSet handles collisions", () => {
    const set = new HashSet();

    set.add("Aa");
    set.add("BB");

    assert.equal(set.has("Aa"), true);
    assert.equal(set.has("BB"), true);
    assert.equal(set.length(), 2);
});

test("HashSet automatically resizes", () => {
    const set = new HashSet();

    for (let i = 0; i < 13; i++) {
        set.add(`key${i}`);
    }

    assert.equal(set.capacity, 32);
    assert.equal(set.length(), 13);
});

test("HashSet clears all keys", () => {
    const set = new HashSet();

    set.add("Python");
    set.add("JavaScript");
    set.clear();

    assert.equal(set.length(), 0);
    assert.deepEqual(set.keys(), []);
});

console.log(`\nAll ${passed} tests passed!`);
