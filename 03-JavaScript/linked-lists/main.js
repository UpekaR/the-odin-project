import { LinkedList } from "./LinkedList.js";

const list = new LinkedList();

list.append("dog");
list.append("cat");
list.append("parrot");
list.append("hamster");
list.append("snake");
list.append("turtle");

console.log("\n--- My Linked List ---\n");

console.log(list.toString());

console.log("\n--- List Information ---\n");

console.log("Size:", list.size());
console.log("Head:", list.head());
console.log("Tail:", list.tail());
console.log("Value at index 2:", list.at(2));
console.log("Contains cat:", list.contains("cat"));
console.log("Contains lion:", list.contains("lion"));
console.log("Index of snake:", list.findIndex("snake"));

console.log("\n--- Prepend ---\n");

list.prepend("rabbit");
console.log(list.toString());

console.log("\n--- Pop ---\n");

console.log("Removed:", list.pop());
console.log(list.toString());

console.log("\n--- Insert Multiple Nodes ---\n");

list.insertAt(1, "fox", "owl");
console.log(list.toString());

console.log("\n--- Remove a Node ---\n");

console.log("Removed:", list.removeAt(2));
console.log(list.toString());

console.log("\n--- Final Information ---\n");

console.log("Size:", list.size());
console.log("Head:", list.head());
console.log("Tail:", list.tail());