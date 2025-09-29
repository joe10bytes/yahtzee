// game logic
let currentDice = [];
let rollsLeft = 3;
let heldDice = [false, false, false, false, false];

function rollDice(numDice = 5) {
    let dice = [];
    for (let i = 0; i < numDice; i++) {
        dice.push(Math.floor(Math.random() * 6) + 1);
    }
    return dice;
}

function sum(arr) {
    return arr.reduce((a, b) => a + b, 0);
}

function counts(dice) {
    let c = {};
    for (let d of dice) {
        c[d] = (c[d] || 0) + 1;
    }
    return c;
}

// Base score
class Score {
    constructor(name) {
        this.name = name;
        this.used = false;
        this.points = 0;
    }
    score(dice) {
        return 0;
    }
}

// Categories
class Singles extends Score {
    constructor(name, face) {
        super(name);
        this.face = face;
    }
    score(dice) {
        return dice.filter(d => d === this.face).reduce((a, b) => a + b, 0);
    }
}

class OfAKind extends Score {
    constructor(name, needed) {
        super(name);
        this.needed = needed;
    }
    score(dice) {
        let c = counts(dice);
        for (let k in c) {
            if (c[k] >= this.needed) return sum(dice);
        }
        return 0;
    }
}

class FullHouse extends Score {
    score(dice) {
        let c = Object.values(counts(dice));
        if (c.includes(3) && c.includes(2)) return 25;
        return 0;
    }
}

class Straight extends Score {
    constructor(name, length, points) {
        super(name);
        this.length = length;
        this.Straightpoints = points;
    }
    score(dice) {
        let uniq = [...new Set(dice)].sort((a, b) => a - b).join("");
        let straights = ["1234", "2345", "3456", "12345", "23456"];
        for (let st of straights) {
            if (st.length === this.length && uniq.includes(st)) {
                return this.Straightpoints;
            }
        }
        return 0;
    }
}

class Yahtzee extends Score {
    score(dice) {
        let c = Object.values(counts(dice));
        if (c.includes(5)) return 50;
        return 0;
    }
}

class Chance extends Score {
    score(dice) {
        return sum(dice);
    }
}

class Player {
    constructor(name) {
        this.name = name;
        this.categories = [
            new Singles("Ones", 1),
            new Singles("Twos", 2),
            new Singles("Threes", 3),
            new Singles("Fours", 4),
            new Singles("Fives", 5),
            new Singles("Sixes", 6),
            new OfAKind("Three of a Kind", 3),
            new OfAKind("Four of a Kind", 4),
            new FullHouse("Full House"),
            new Straight("Small Straight", 4, 30),
            new Straight("Large Straight", 5, 40),
            new Yahtzee("Yahtzee"),
            new Chance("Chance")
        ];
    }

    getCategory(name) {
        return this.categories.find(c => c.name === name);
    }

    totalScore() {
        return this.categories.reduce((a, c) => a + c.points, 0);
    }

    upperSectionSum() {
        return this.categories
            .filter(c => c instanceof Singles)
            .reduce((a, c) => a + c.points, 0);
    }

    bonus() {
        return this.upperSectionSum() >= 63 ? 35 : 0;
    }

    availableCategories() {
        return this.categories.filter(c => !c.used);
    }
}

// player
let you = new Player("You");

// ui
document.getElementById("roll-btn").addEventListener("click", () => {
    if (rollsLeft === 0) {
        alert("No rolls left! Choose a category.");
        return;
    }

    for (let i = 0; i < 5; i++) {
        if (!heldDice[i]) {
            currentDice[i] = Math.floor(Math.random() * 6) + 1;
        }
        document.getElementById("dice" + (i + 1)).textContent = currentDice[i];
    }

    rollsLeft--;
    document.getElementById("rolls-left").textContent = "Rolls left: " + rollsLeft;
});

// click dice to hold/unhold
for (let i = 0; i < 5; i++) {
    document.getElementById("dice" + (i + 1)).addEventListener("click", () => {
        if (currentDice.length === 0) return; // can't hold before first roll
        heldDice[i] = !heldDice[i];
        document.getElementById("dice" + (i + 1)).style.backgroundColor = heldDice[i] ? "lightgreen" : "";
    });
}

// click category to score
document.querySelectorAll("[data-cat]").forEach(cell => {
    cell.addEventListener("click", () => {
        let category = cell.getAttribute("data-cat");

        if (currentDice.length === 0) {
            alert("Roll the dice first!");
            return;
        }

        let catObj = you.getCategory(category);

        if (!catObj || catObj.used) {
            alert("Category already used!");
            return;
        }

        let points = catObj.score(currentDice);
        catObj.points = points;
        catObj.used = true;
        cell.textContent = points;

        // update sum, bonus, total
        document.getElementById("you-sum").textContent = you.upperSectionSum();
        document.getElementById("you-bonus").textContent = you.bonus();
        document.getElementById("you-total").textContent =
            you.totalScore() + you.bonus();

        // reset dice and rolls for next turn
        currentDice = [];
        heldDice = [false, false, false, false, false];
        rollsLeft = 3;
        document.getElementById("rolls-left").textContent = "Rolls left: 3";
        for (let i = 0; i < 5; i++) {
            document.getElementById("dice" + (i + 1)).textContent = "-";
            document.getElementById("dice" + (i + 1)).style.backgroundColor = "";
        }

        // check game over
        if (you.availableCategories().length === 0) {
            alert("Game Over! Final Score: " + (you.totalScore() + you.bonus()));
        }
    });
});
