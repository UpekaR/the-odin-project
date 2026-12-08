module.exports = {
    testEnvironment: "node",

    transform: {
        "^.+\\.js$": "babel-jest"
    },

    collectCoverageFrom: [
        "src/Ship.js",
        "src/Gameboard.js",
        "src/Player.js",
        "src/ComputerAI.js",
        "src/GameController.js"
    ]
};