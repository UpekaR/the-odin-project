import Project from "./project.js";
import { saveProjects, loadProjects } from "./storage.js";

class TaskManager {
    constructor() {
        this.projects = loadProjects();

        if (!this.getProject("inbox")) {
            this.projects.unshift(
                new Project({
                    id: "inbox",
                    name: "Inbox",
                    color: "#8b5cf6"
                })
            );

            this.save();
        }
    }

    save() {
        return saveProjects(this.projects);
    }

    // Project management

    getProjects() {
        return this.projects;
    }

    getProject(id) {
        return this.projects.find(project => project.id === id);
    }

    addProject(name, color = "#8b5cf6") {
        if (!name.trim()) {
            return null;
        }

        const project = new Project({
            name: name.trim(),
            color
        });

        this.projects.push(project);
        this.save();

        return project;
    }

    updateProject(id, name, color) {
        const project = this.getProject(id);

        if (!project || id === "inbox" || !name.trim()) {
            return false;
        }

        project.name = name.trim();
        project.color = color || project.color;

        this.save();

        return true;
    }

    deleteProject(id) {
        if (id === "inbox") {
            return false;
        }

        const project = this.getProject(id);

        if (!project) {
            return false;
        }

        const inbox = this.getProject("inbox");

        inbox.todos.push(...project.todos);

        this.projects = this.projects.filter(
            project => project.id !== id
        );

        this.save();

        return true;
    }

    // Task management

    addTodo(data, projectId = "inbox") {
        if (!data.title || !data.title.trim()) {
            return null;
        }

        const project =
            this.getProject(projectId) || this.getProject("inbox");

        const todo = project.addTodo({
            ...data,
            title: data.title.trim()
        });

        this.save();

        return todo;
    }

    getAllTodos() {
        return this.projects.flatMap(project =>
            project.todos.map(todo => ({
                todo,
                projectId: project.id,
                projectName: project.name,
                projectColor: project.color
            }))
        );
    }

    findTodo(todoId) {
        return this.getAllTodos().find(
            item => item.todo.id === todoId
        );
    }

    updateTodo(todoId, updates) {
        const result = this.findTodo(todoId);

        if (!result) {
            return false;
        }

        const allowedFields = [
            "title",
            "description",
            "dueDate",
            "priority",
            "notes",
            "estimatedTime"
        ];

        if (
            updates.title !== undefined &&
            !updates.title.trim()
        ) {
            return false;
        }

        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                result.todo[field] = updates[field];
            }
        });

        this.save();

        return true;
    }

    deleteTodo(todoId) {
        const result = this.findTodo(todoId);

        if (!result) {
            return false;
        }

        const project = this.getProject(result.projectId);

        project.removeTodo(todoId);

        this.save();

        return true;
    }

    toggleTodo(todoId) {
        const result = this.findTodo(todoId);

        if (!result) {
            return false;
        }

        result.todo.toggleComplete();

        this.save();

        return true;
    }

    moveTodo(todoId, newProjectId) {
        const result = this.findTodo(todoId);
        const newProject = this.getProject(newProjectId);

        if (!result || !newProject) {
            return false;
        }

        if (result.projectId === newProjectId) {
            return true;
        }

        const oldProject = this.getProject(result.projectId);

        oldProject.removeTodo(todoId);
        newProject.todos.push(result.todo);

        this.save();

        return true;
    }

    // Subtask management

    addSubtask(todoId, title) {
        const result = this.findTodo(todoId);

        if (!result || !title.trim()) {
            return false;
        }

        result.todo.addSubtask(title.trim());

        this.save();

        return true;
    }

    toggleSubtask(todoId, subtaskId) {
        const result = this.findTodo(todoId);

        if (!result) {
            return false;
        }

        result.todo.toggleSubtask(subtaskId);

        this.save();

        return true;
    }

    deleteSubtask(todoId, subtaskId) {
        const result = this.findTodo(todoId);

        if (!result) {
            return false;
        }

        result.todo.removeSubtask(subtaskId);

        this.save();

        return true;
    }

    // Dashboard statistics

    getStatistics() {
        const todos = this.getAllTodos().map(item => item.todo);

        const total = todos.length;
        const completed = todos.filter(todo => todo.completed).length;
        const pending = total - completed;

        return {
            total,
            completed,
            pending,
            progress: total === 0
                ? 0
                : Math.round((completed / total) * 100)
        };
    }
}

const taskManager = new TaskManager();

export default taskManager;