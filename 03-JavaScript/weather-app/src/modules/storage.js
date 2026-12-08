
const PREFIX = "atmos-";

export function readStorage(key, fallback = null) {
    try {
        const value = localStorage.getItem(PREFIX + key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

export function writeStorage(key, value) {
    try {
        localStorage.setItem(
            PREFIX + key,
            JSON.stringify(value)
        );
    } catch {
        console.warn("Unable to save preferences.");
    }
}

export function getFavourites() {
    const data = readStorage("favourites", []);
    return Array.isArray(data) ? data : [];
}

export function toggleFavourite(location) {
    const favourites = getFavourites();

    const exists = favourites.includes(location);

    const updated = exists
        ? favourites.filter(city => city !== location)
        : [...favourites, location];

    writeStorage("favourites", updated);

    return !exists;
}

export function getRecentSearches() {
    const data = readStorage("recent-searches", []);
    return Array.isArray(data) ? data : [];
}

export function addRecentSearch(location) {
    const recent = getRecentSearches().filter(
        city => city.toLowerCase() !== location.toLowerCase()
    );

    recent.unshift(location);

    writeStorage("recent-searches", recent.slice(0, 10));
}

export function clearRecentSearches() {
    writeStorage("recent-searches", []);
}
