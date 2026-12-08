export class HashMap {
    constructor() {
        this.loadFactor = 0.75;
        this.capacity = 16;
        this.count = 0;

        this.buckets = this.createBuckets();
    }

    // Create independent buckets
    createBuckets() {
        return Array.from(
            { length: this.capacity },
            () => []
        );
    }

    // Convert a string key into a bucket index
    hash(key) {
        if (typeof key !== "string") {
            throw new TypeError("Key must be a string");
        }

        let hashCode = 0;
        const primeNumber = 31;

        for (let i = 0; i < key.length; i++) {
            hashCode =
                (primeNumber * hashCode + key.charCodeAt(i))
                % this.capacity;
        }

        return hashCode;
    }

    // Safely access a bucket
    getBucket(index) {
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= this.buckets.length
        ) {
            throw new Error(
                "Trying to access index out of bounds"
            );
        }

        return this.buckets[index];
    }

    // Insert or update a key-value pair
    set(key, value) {
        const index = this.hash(key);
        const bucket = this.getBucket(index);

        for (const entry of bucket) {
            if (entry.key === key) {
                entry.value = value;
                return;
            }
        }

        bucket.push({ key, value });
        this.count++;

        if (this.getLoadLevel() > this.loadFactor) {
            this.resize();
        }
    }

    // Retrieve a value
    get(key) {
        const bucket = this.getBucket(this.hash(key));

        const entry = bucket.find(
            entry => entry.key === key
        );

        return entry?.value;
    }

    // Check whether a key exists
    has(key) {
        const bucket = this.getBucket(this.hash(key));

        return bucket.some(
            entry => entry.key === key
        );
    }

    // Remove a key-value pair
    remove(key) {
        const bucket = this.getBucket(this.hash(key));

        const index = bucket.findIndex(
            entry => entry.key === key
        );

        if (index === -1) {
            return false;
        }

        bucket.splice(index, 1);
        this.count--;

        return true;
    }

    // Return the number of stored keys
    length() {
        return this.count;
    }

    // Remove all entries
    clear() {
        this.buckets = this.createBuckets();
        this.count = 0;
    }

    // Return all keys
    keys() {
        return this.entries().map(
            ([key]) => key
        );
    }

    // Return all values
    values() {
        return this.entries().map(
            ([key, value]) => value
        );
    }

    // Return all key-value pairs
    entries() {
        const result = [];

        for (const bucket of this.buckets) {
            for (const entry of bucket) {
                result.push([
                    entry.key,
                    entry.value
                ]);
            }
        }

        return result;
    }

    // Calculate the current load level
    getLoadLevel() {
        return this.count / this.capacity;
    }

    // Double the capacity and rehash all entries
    resize() {
        const oldEntries = this.entries();

        this.capacity *= 2;
        this.buckets = this.createBuckets();
        this.count = 0;

        for (const [key, value] of oldEntries) {
            this.set(key, value);
        }
    }
}