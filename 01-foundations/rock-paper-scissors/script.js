function getComputerChoice() {
    let randomNumber = Math.random();

    if (randomNumber < 1 / 3) {
        return "rock";
    } else if (randomNumber < 2 / 3) {
        return "paper";
    } else {
        return "scissors";
    }
}

function getHumanChoice() {
    return prompt("Choose rock, paper or scissors:");
}

function playGame() {
    let humanScore = 0;
    let computerScore = 0;

    function playRound(humanChoice, computerChoice) {
        humanChoice = humanChoice.toLowerCase();

        console.log("You chose: " + humanChoice);
        console.log("Computer chose: " + computerChoice);

        if (humanChoice === computerChoice) {
            console.log("It's a draw!");
        } else if (
            (humanChoice === "rock" && computerChoice === "scissors") ||
            (humanChoice === "paper" && computerChoice === "rock") ||
            (humanChoice === "scissors" && computerChoice === "paper")
        ) {
            console.log("You win! " + humanChoice + " beats " + computerChoice);
            humanScore++;
        } else {
            console.log("You lose! " + computerChoice + " beats " + humanChoice);
            computerScore++;
        }

        console.log("Score: You " + humanScore + " - " + computerScore + " Computer");
    }

    for (let round = 1; round <= 5; round++) {
        console.log("--- Round " + round + " ---");

        playRound(getHumanChoice(), getComputerChoice());
    }

    console.log("--- Final Results ---");

    if (humanScore > computerScore) {
        console.log("Congratulations! You won the game!");
    } else if (computerScore > humanScore) {
        console.log("Computer wins! Better luck next time.");
    } else {
        console.log("The game ended in a draw!");
    }

    console.log("Final score: " + humanScore + " - " + computerScore);
}

playGame();