import { HashMap } from "./HashMap.js";
import { HashSet } from "./HashSet.js";

const map = new HashMap();

function showStats(title) {
    console.log(`\n--- ${title} ---\n`);

    console.table({
        Entries: map.length(),
        Capacity: map.capacity,
        "Load factor": map.loadFactor,
        "Load level": map.getLoadLevel().toFixed(4)
    });
}

// Populate the HashMap

map.set("apple", "red");
map.set("banana", "yellow");
map.set("carrot", "orange");
map.set("dog", "brown");
map.set("elephant", "gray");
map.set("frog", "green");
map.set("grape", "purple");
map.set("hat", "black");
map.set("ice cream", "white");
map.set("jacket", "blue");
map.set("kite", "pink");
map.set("lion", "golden");

showStats("Initial HashMap");

// Update existing keys

map.set("apple", "green");
map.set("banana", "brown");

showStats("After Updating Existing Keys");

// Trigger automatic growth

map.set("moon", "silver");

showStats("After Automatic Resizing");

// Update after resizing

map.set("jacket", "navy");
map.set("kite", "purple");

showStats("After Updating Expanded HashMap");

// Display bucket distribution

console.log("\n--- Bucket Distribution ---\n");

console.table(
    map.buckets.map((bucket, index) => ({
        Bucket: index,
        Entries: bucket.length,
        Keys: bucket.map(entry => entry.key).join(", ")
    }))
);

// Test other operations

console.log("\n--- HashMap Operations ---\n");

console.log("Get apple:", map.get("apple"));
console.log("Get moon:", map.get("moon"));
console.log("Get missing key:", map.get("sun"));

console.log("Has frog:", map.has("frog"));
console.log("Has tiger:", map.has("tiger"));

console.log("Remove dog:", map.remove("dog"));
console.log("Remove missing key:", map.remove("sun"));

console.log("Length:", map.length());

console.log("\nKeys:", map.keys());
console.log("\nValues:", map.values());

console.log("\n--- All Entries ---\n");

console.table(
    map.entries().map(([key, value]) => ({
        Key: key,
        Value: value
    }))
);

// Clear the HashMap

map.clear();

showStats("After Clearing");

// Extra Credit: HashSet

console.log("\n--- HashSet ---\n");

const set = new HashSet();

set.add("JavaScript");
set.add("Python");
set.add("C++");
set.add("JavaScript");

console.log("Unique keys:", set.keys());
console.log("Total unique keys:", set.length());

console.log("Has Python:", set.has("Python"));

set.remove("Python");

console.log("After removal:", set.keys());