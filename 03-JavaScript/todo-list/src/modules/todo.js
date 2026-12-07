export default class Todo {
    constructor({
        id = crypto.randomUUID(),
        title,
        description = "",
        dueDate = "",
        priority = "medium",
        notes = "",
        estimatedTime = 0,
        completed = false,
        checklist = [],
        createdAt = new Date().toISOString(),
        completedAt = null
    }) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.notes = notes;
        this.estimatedTime = estimatedTime;
        this.completed = completed;
        this.checklist = checklist;
        this.createdAt = createdAt;
        this.completedAt = completedAt;
    }

    toggleComplete() {
        this.completed = !this.completed;
        this.completedAt = this.completed
            ? new Date().toISOString()
            : null;
    }

    addSubtask(title) {
        this.checklist.push({
            id: crypto.randomUUID(),
            title,
            completed: false
        });
    }

    toggleSubtask(id) {
        const subtask = this.checklist.find(item => item.id === id);

        if (subtask) {
            subtask.completed = !subtask.completed;
        }
    }

    removeSubtask(id) {
        this.checklist = this.checklist.filter(item => item.id !== id);
    }

    getProgress() {
        if (this.checklist.length === 0) {
            return this.completed ? 100 : 0;
        }

        const completed = this.checklist.filter(item => item.completed).length;

        return Math.round((completed / this.checklist.length) * 100);
    }
}