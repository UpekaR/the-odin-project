import Project from "./project.js";

const STORAGE_KEY = "midnight-focus-data";

export function saveProjects(projects) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(projects)
        );

        return true;
    } catch (error) {
        console.error("Unable to save projects:", error);
        return false;
    }
}

export function loadProjects() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return [];
        }

        const data = JSON.parse(savedData);

        if (!Array.isArray(data)) {
            return [];
        }

        return data.map(project => new Project(project));

    } catch (error) {
        console.error("Unable to load projects:", error);
        return [];
    }
}