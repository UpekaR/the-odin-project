import {
    isDueToday,
    isOverdue,
    isUpcoming,
    getPriorityWeight
} from "./utils.js";

export function filterByView(tasks, view) {
    switch (view) {
        case "all":
            return tasks;

        case "inbox":
            return tasks.filter(
                item => item.projectId === "inbox"
            );

        case "today":
            return tasks.filter(item =>
                !item.todo.completed &&
                isDueToday(item.todo.dueDate)
            );

        case "upcoming":
            return tasks.filter(item =>
                !item.todo.completed &&
                isUpcoming(item.todo.dueDate)
            );

        case "overdue":
            return tasks.filter(item =>
                !item.todo.completed &&
                isOverdue(item.todo.dueDate)
            );

        case "quick-wins":
            return tasks.filter(item =>
                !item.todo.completed &&
                item.todo.estimatedTime > 0 &&
                item.todo.estimatedTime <= 15
            );

        case "brain-dump":
            return tasks.filter(item =>
                !item.todo.completed &&
                item.projectId === "inbox" &&
                !item.todo.dueDate
            );

        case "completed":
            return tasks.filter(
                item => item.todo.completed
            );

        default:
            return tasks.filter(
                item => item.projectId === view
            );
    }
}

export function searchTasks(tasks, query) {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) return tasks;

    return tasks.filter(({ todo, projectName }) => {
        const searchableText = [
            todo.title,
            todo.description,
            todo.notes,
            projectName,
            ...todo.checklist.map(item => item.title)
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm);
    });
}

export function filterByPriority(tasks, priority) {
    if (priority === "all") return tasks;

    return tasks.filter(
        item => item.todo.priority === priority
    );
}

export function sortTasks(tasks, sortBy) {
    const sorted = [...tasks];

    switch (sortBy) {
        case "priority":
            return sorted.sort((a, b) =>
                getPriorityWeight(b.todo.priority) -
                getPriorityWeight(a.todo.priority)
            );

        case "due-date":
            return sorted.sort((a, b) =>
                (a.todo.dueDate || "9999-12-31")
                    .localeCompare(
                        b.todo.dueDate || "9999-12-31"
                    )
            );

        case "newest":
            return sorted.sort((a, b) =>
                new Date(b.todo.createdAt) -
                new Date(a.todo.createdAt)
            );

        case "oldest":
            return sorted.sort((a, b) =>
                new Date(a.todo.createdAt) -
                new Date(b.todo.createdAt)
            );

        case "alphabetical":
            return sorted.sort((a, b) =>
                a.todo.title.localeCompare(b.todo.title)
            );

        case "duration":
            return sorted.sort((a, b) =>
                (a.todo.estimatedTime || Infinity) -
                (b.todo.estimatedTime || Infinity)
            );

        default:
            return sorted;
    }
}