
import "./style.css";

import { initializeUI } from "./modules/ui.js";
import { initializeFocusUI } from "./modules/focusUI.js";

function startApp() {
    initializeUI();
    initializeFocusUI();

    console.log("Midnight Focus initialized successfully.");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp, {
        once: true
    });
} else {
    startApp();
}
