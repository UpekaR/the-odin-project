import Todo from "./todo.js";

export default class Project {
    constructor({
        id = crypto.randomUUID(),
        name,
        color = "#8b5cf6",
        todos = []
    }) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.todos = todos.map(todo => new Todo(todo));
    }

    addTodo(data) {
        const todo = new Todo(data);

        this.todos.push(todo);

        return todo;
    }

    removeTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
    }

    getTodo(id) {
        return this.todos.find(todo => todo.id === id);
    }

    getCompletedTodos() {
        return this.todos.filter(todo => todo.completed);
    }

    getPendingTodos() {
        return this.todos.filter(todo => !todo.completed);
    }

    getProgress() {
        if (this.todos.length === 0) {
            return 0;
        }

        return Math.round(
            (this.getCompletedTodos().length / this.todos.length) * 100
        );
    }
}