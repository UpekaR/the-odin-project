import { FLEET } from "./Gameboard.js";

export class DOMController {
    constructor() {
        this.get = id => document.getElementById(id);
    }

    coordinateName(x, y) {
        return `${String.fromCharCode(65 + x)}${y + 1}`;
    }

    setStatus(title, message, phase = "BATTLE") {
        this.get("status-title").textContent = title;
        this.get("status-message").textContent = message;
        this.get("phase-label").textContent = phase;
    }

    renderBoard(
        container,
        board,
        revealShips,
        options = {}
    ) {
        container.replaceChildren();

        const corner = document.createElement("span");
        corner.className = "board-label";
        container.appendChild(corner);

        for (let x = 0; x < board.size; x++) {
            const label = document.createElement("span");

            label.className = "board-label";
            label.textContent = String.fromCharCode(65 + x);

            container.appendChild(label);
        }

        for (let y = 0; y < board.size; y++) {
            const label = document.createElement("span");

            label.className = "board-label";
            label.textContent = y + 1;

            container.appendChild(label);

            for (let x = 0; x < board.size; x++) {
                const cell = document.createElement("button");

                const status = board.getCellStatus(
                    x, y, revealShips
                );

                cell.className = `cell ${status}`;
                cell.dataset.x = x;
                cell.dataset.y = y;
                cell.type = "button";

                cell.setAttribute(
                    "aria-label",
                    `${this.coordinateName(x, y)}: ${status}`
                );

                if (status === "hit") {
                    cell.textContent = "×";
                }

                if (status === "miss") {
                    cell.textContent = "•";
                }

                if (status === "sunk") {
                    cell.textContent = "✕";
                }

                const clickable =
                    options.onClick &&
                    (
                        options.placement ||
                        !board.hasBeenAttacked(x, y)
                    );

                cell.disabled = !clickable;

                if (clickable) {
                    cell.classList.add("targetable");

                    cell.addEventListener("click", () => {
                        options.onClick(x, y);
                    });
                }

                if (options.onPreview) {
                    cell.addEventListener("mouseenter", () => {
                        options.onPreview(x, y);
                    });
                }

                if (options.onDrop) {
                    cell.addEventListener("dragover", event => {
                        event.preventDefault();

                        if (options.onPreview) {
                            options.onPreview(x, y);
                        }
                    });

                    cell.addEventListener("drop", event => {
                        event.preventDefault();
                        options.onDrop(x, y);
                    });
                }

                container.appendChild(cell);
            }
        }

        container.onmouseleave = () => {
            this.clearPreview(container);
        };
    }

    clearPreview(container) {
        container.querySelectorAll(".cell").forEach(cell => {
            cell.classList.remove(
                "preview-valid",
                "preview-invalid"
            );
        });
    }

    previewPlacement(board, ship, x, y, orientation) {
        const container = this.get("placement-board");

        this.clearPreview(container);

        if (!ship) return;

        const valid = board.canPlaceShip(
            ship.length, x, y, orientation
        );

        const coordinates = board.getShipCoordinates(
            ship.length, x, y, orientation
        );

        for (const [cx, cy] of coordinates) {
            const cell = container.querySelector(
                `[data-x="${cx}"][data-y="${cy}"]`
            );

            if (cell) {
                cell.classList.add(
                    valid ? "preview-valid" : "preview-invalid"
                );
            }
        }
    }

    renderFleetSelection(
        remaining,
        selected,
        onSelect
    ) {
        const container = this.get("fleet-selection");

        container.replaceChildren();

        FLEET.forEach(ship => {
            const available = remaining.some(
                item => item.name === ship.name
            );

            const button = document.createElement("button");

            button.className = "fleet-option";
            button.disabled = !available;
            button.draggable = available;

            if (!available) {
                button.classList.add("deployed");
            }

            if (selected?.name === ship.name) {
                button.classList.add("selected");
            }

            const name = document.createElement("span");

            name.textContent = available
                ? ship.name
                : `✓ ${ship.name}`;

            const preview = document.createElement("span");

            preview.className = "ship-preview";

            for (let i = 0; i < ship.length; i++) {
                preview.appendChild(
                    document.createElement("span")
                );
            }

            button.append(name, preview);

            button.addEventListener("click", () => {
                onSelect(ship, true);
            });

            button.addEventListener("dragstart", event => {
                event.dataTransfer.setData(
                    "text/plain", ship.name
                );

                event.dataTransfer.effectAllowed = "move";

                onSelect(ship, false);
            });

            container.appendChild(button);
        });
    }

    renderFleetStatus(container, board) {
        container.replaceChildren();

        board.ships.forEach(ship => {
            const tag = document.createElement("span");

            tag.className = "fleet-tag";
            tag.textContent = ship.name;

            if (ship.isSunk()) {
                tag.classList.add("destroyed");
            }

            container.appendChild(tag);
        });
    }

    renderStatistics(stats) {
        const container = this.get("statistics");

        container.replaceChildren();

        const values = [
            ["Shots Fired", stats.shots],
            ["Accuracy", `${stats.accuracy}%`],
            ["Enemy Ships Sunk", `${stats.sunk}/5`],
            ["Fleet Remaining", `${stats.remainingShips}/5`]
        ];

        values.forEach(([label, value]) => {
            const card = document.createElement("div");
            card.className = "stat-card";

            const caption = document.createElement("span");
            caption.textContent = label;

            const number = document.createElement("strong");
            number.textContent = value;

            card.append(caption, number);
            container.appendChild(card);
        });
    }

    renderHistory(history) {
        const container = this.get("battle-log");

        container.replaceChildren();

        this.get("turn-count").textContent =
            `${history.length} attacks`;

        if (history.length === 0) {
            const message = document.createElement("p");

            message.textContent =
                "No attacks recorded. Awaiting first strike.";

            container.appendChild(message);
            return;
        }

        [...history].reverse().forEach(entry => {
            const row = document.createElement("div");

            row.className = `log-entry ${entry.status}`;

            const number = document.createElement("span");

            number.className = "log-number";
            number.textContent = `#${entry.turn}`;

            const description = document.createElement("span");

            const coordinate = this.coordinateName(
                ...entry.coordinates
            );

            const result = entry.status === "sunk"
                ? `sank ${entry.ship}`
                : entry.status === "hit"
                    ? "scored a hit"
                    : "missed";

            description.textContent =
                `${entry.attacker} → ${coordinate}: ${result}`;

            row.append(number, description);
            container.appendChild(row);
        });
    }

    showPlacement() {
        this.get("placement-section").hidden = false;
        this.get("battle-section").hidden = true;
    }

    showBattle() {
        this.get("settings").hidden = true;
        this.get("placement-section").hidden = true;
        this.get("battle-section").hidden = false;
    }

    showPrivacy(name, message, onContinue) {
        this.get("privacy-title").textContent =
            `${name}, you're up!`;

        this.get("privacy-message").textContent = message;

        this.get("privacy-screen").hidden = false;

        this.get("privacy-continue").onclick = () => {
            onContinue();
            this.get("privacy-screen").hidden = true;
        };

        this.get("privacy-continue").focus();
    }

    showResult(winner, stats, victory, multiplayer) {
        this.get("result-icon").textContent =
            victory || multiplayer ? "🏆" : "⚓";

        this.get("result-title").textContent = multiplayer
            ? `${winner.name} wins!`
            : victory
                ? "Victory, Commander!"
                : "Mission Failed";

        this.get("result-message").textContent =
            `${winner.name} has destroyed the opposing fleet.`;

        this.get("result-stats").textContent =
            `${stats.shots} shots · ${stats.hits} hits · ` +
            `${stats.accuracy}% accuracy`;

        this.get("result-screen").hidden = false;
    }
}