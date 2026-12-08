function merge(left, right) {
    const sorted = [];

    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
            sorted.push(left[i]);
            i++;
        } else {
            sorted.push(right[j]);
            j++;
        }
    }

    return sorted.concat(
        left.slice(i),
        right.slice(j)
    );
}

export function mergeSort(array) {
    // Base case
    if (array.length <= 1) {
        return array.slice();
    }

    // Divide the array
    const middle = Math.floor(array.length / 2);

    const left = array.slice(0, middle);
    const right = array.slice(middle);

    // Recursively sort and merge
    return merge(
        mergeSort(left),
        mergeSort(right)
    );
}