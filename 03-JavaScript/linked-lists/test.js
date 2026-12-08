import assert from "node:assert/strict";
import { Node } from "./Node.js";
import { LinkedList } from "./LinkedList.js";

let passed = 0;

function test(name, callback) {
    callback();
    passed++;
    console.log(`PASS: ${name}`);
}

function createList(...values) {
    const list = new LinkedList();
    values.forEach(value => list.append(value));
    return list;
}

test("Node default properties", () => {
    const node = new Node();
    assert.equal(node.value, null);
    assert.equal(node.nextNode, null);
});

test("Empty list size", () => {
    assert.equal(createList().size(), 0);
});

test("Empty list head", () => {
    assert.equal(createList().head(), undefined);
});

test("Empty list tail", () => {
    assert.equal(createList().tail(), undefined);
});

test("Empty list string", () => {
    assert.equal(createList().toString(), "");
});

test("Pop empty list", () => {
    assert.equal(createList().pop(), undefined);
});

test("Append first node", () => {
    const list = createList(1);
    assert.equal(list.head(), 1);
    assert.equal(list.tail(), 1);
    assert.equal(list.size(), 1);
});

test("Append multiple nodes", () => {
    const list = createList(1, 2, 3);
    assert.equal(list.tail(), 3);
    assert.equal(list.size(), 3);
});

test("Prepend to empty list", () => {
    const list = createList();
    list.prepend(1);
    assert.equal(list.head(), 1);
    assert.equal(list.tail(), 1);
});

test("Prepend to existing list", () => {
    const list = createList(2, 3);
    list.prepend(1);
    assert.equal(list.head(), 1);
    assert.equal(list.size(), 3);
});

test("Access valid index", () => {
    assert.equal(createList(1, 2, 3).at(1), 2);
});

test("Access invalid index", () => {
    const list = createList(1, 2, 3);
    assert.equal(list.at(-1), undefined);
    assert.equal(list.at(3), undefined);
    assert.equal(list.at(1.5), undefined);
});

test("Pop removes head", () => {
    const list = createList(1, 2, 3);
    assert.equal(list.pop(), 1);
    assert.equal(list.head(), 2);
    assert.equal(list.size(), 2);
});

test("Pop last remaining node", () => {
    const list = createList(1);
    assert.equal(list.pop(), 1);
    assert.equal(list.size(), 0);
    assert.equal(list.head(), undefined);
    assert.equal(list.tail(), undefined);
});

test("Contains existing value", () => {
    assert.equal(createList(1, 2, 3).contains(2), true);
});

test("Contains missing value", () => {
    assert.equal(createList(1, 2, 3).contains(9), false);
});

test("Find existing value", () => {
    assert.equal(createList(1, 2, 3).findIndex(3), 2);
});

test("Find missing value", () => {
    assert.equal(createList(1, 2, 3).findIndex(9), -1);
});

test("Find first duplicate value", () => {
    assert.equal(createList(1, 2, 2, 3).findIndex(2), 1);
});

test("Correct string format", () => {
    assert.equal(
        createList(1, 2, 3).toString(),
        "( 1 ) -> ( 2 ) -> ( 3 ) -> null"
    );
});

test("Insert at beginning", () => {
    const list = createList(3, 4);
    list.insertAt(0, 1, 2);
    assert.equal(list.toString(), "( 1 ) -> ( 2 ) -> ( 3 ) -> ( 4 ) -> null");
});

test("Insert multiple values in middle", () => {
    const list = createList(1, 2, 3);
    list.insertAt(1, 10, 11);
    assert.equal(list.toString(), "( 1 ) -> ( 10 ) -> ( 11 ) -> ( 2 ) -> ( 3 ) -> null");
    assert.equal(list.size(), 5);
});

test("Insert at end", () => {
    const list = createList(1, 2);
    list.insertAt(2, 3, 4);
    assert.equal(list.tail(), 4);
    assert.equal(list.size(), 4);
});

test("Insert into empty list", () => {
    const list = createList();
    list.insertAt(0, 1, 2);
    assert.equal(list.head(), 1);
    assert.equal(list.tail(), 2);
});

test("Insert without values", () => {
    const list = createList(1, 2);
    list.insertAt(1);
    assert.equal(list.size(), 2);
});

test("Insert at invalid index", () => {
    const list = createList(1, 2);
    assert.throws(() => list.insertAt(-1, 5), RangeError);
    assert.throws(() => list.insertAt(3, 5), RangeError);
    assert.throws(() => list.insertAt(0.5, 5), RangeError);
});

test("Remove first node", () => {
    const list = createList(1, 2, 3);
    list.removeAt(0);
    assert.equal(list.head(), 2);
    assert.equal(list.size(), 2);
});

test("Remove middle node", () => {
    const list = createList(1, 2, 3);
    list.removeAt(1);
    assert.equal(list.toString(), "( 1 ) -> ( 3 ) -> null");
});

test("Remove last node", () => {
    const list = createList(1, 2, 3);
    list.removeAt(2);
    assert.equal(list.tail(), 2);
    assert.equal(list.size(), 2);
});

test("Remove only node", () => {
    const list = createList(1);
    list.removeAt(0);
    assert.equal(list.size(), 0);
    assert.equal(list.head(), undefined);
    assert.equal(list.tail(), undefined);
});

test("Remove at invalid index", () => {
    const list = createList(1, 2);
    assert.throws(() => list.removeAt(-1), RangeError);
    assert.throws(() => list.removeAt(2), RangeError);
    assert.throws(() => list.removeAt(0.5), RangeError);
});

test("Remove from empty list", () => {
    assert.throws(() => createList().removeAt(0), RangeError);
});

test("Store different value types", () => {
    const list = createList(0, false, null, "");
    assert.equal(list.at(0), 0);
    assert.equal(list.at(1), false);
    assert.equal(list.at(2), null);
    assert.equal(list.at(3), "");
});

test("Reuse list after removing all nodes", () => {
    const list = createList(1);
    list.pop();
    list.append(2);
    assert.equal(list.head(), 2);
    assert.equal(list.tail(), 2);
    assert.equal(list.size(), 1);
});

console.log(`\nAll ${passed} tests passed!`);