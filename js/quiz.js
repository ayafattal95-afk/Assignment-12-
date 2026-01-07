/**
 * ============================================
 * QUIZ CLASS
 * ============================================
 *
 * This class manages the entire quiz game state.
 *
 * PROPERTIES TO CREATE:
 * - category (string) - The selected category ID
 * - difficulty (string) - easy, medium, or hard
 * - numberOfQuestions (number) - How many questions
 * - playerName (string) - The player's name
 * - score (number) - Current score, starts at 0
 * - questions (array) - Questions from API, starts empty
 * - currentQuestionIndex (number) - Which question we're on, starts at 0
 *
 * METHODS TO IMPLEMENT:
 * - constructor(category, difficulty, numberOfQuestions, playerName)
 * - async getQuestions() - Fetch questions from API
 * - buildApiUrl() - Create the API URL with parameters
 * - incrementScore() - Add 1 to score
 * - getCurrentQuestion() - Get the current question object
 * - nextQuestion() - Move to next question, return true/false
 * - isComplete() - Check if quiz is finished
 * - getScorePercentage() - Calculate percentage (0-100)
 * - saveHighScore() - Save to localStorage
 * - getHighScores() - Load from localStorage
 * - isHighScore() - Check if current score qualifies
 * - endQuiz() - Generate results screen HTML
 *
 */

export default class Quiz {
  // TODO: Create constructor
  // Initialize all properties mentioned above

  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;

    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  // TODO: Create async getQuestions() method
  // 1. Build the API URL using buildApiUrl()
  buildApiUrl() {
    let baseUrl = "https://opentdb.com/api.php";

    let url = baseUrl + "?amount=" + this.numberOfQuestions;
    url += "&difficulty=" + this.difficulty;

    if (this.category) {
      url += "&category=" + this.category;
    }

    return url;
  }
  // 2. Use fetch() to get data
  async getQuestions() {
    let url = this.buildApiUrl();

    let data;
    try {
      data = await (await fetch(url)).json();
    } catch (err) {
      console.log("EROORR FROM CATCH");
      return false;
    }

    // 5. Check if data.response_code === 0 (success)
    if (data.response_code !== 0) {
      console.log("Error: No questions found for this selection");
      return false;
    }

    // 6. Store data.results in this.questions
    this.questions = data.results;

    // 7. Return this.questions
    return this.questions;
  }

  // TODO: Create buildApiUrl() method
  // ? Use URLSearchParams to
  // ? Example result: "https://opentdb.com/api.php?amount=10&difficulty=easy"

  // TODO: Create incrementScore() method
  // ? Simply add 1 to this.score
  incrementScore() {
    this.score++;
  }

  // TODO: Create getCurrentQuestion() method
  // Return this.questions[this.currentQuestionIndex]
  // Return null if index is out of bounds
  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex] || null;
  }

  // TODO: Create nextQuestion() method
  // Increment currentQuestionIndex
  // Return true if there are more questions
  // Return false if quiz is complete
  nextQuestion() {
    this.currentQuestionIndex++;

    if (this.currentQuestionIndex < this.questions.length) {
      return true;
    } else {
      return false;
    }
  }

  // TODO: Create isComplete() method
  // Return true if currentQuestionIndex >= questions.length
  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }

  // TODO: Create getScorePercentage() method
  // Calculate: (score / numberOfQuestions) * 100
  // Round to whole number using Math.round()
  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }

  // TODO: Create saveHighScore() method
  // 1. Get existing high scores using getHighScores()
  // 2. Create new score object: { name, score, total, percentage, difficulty, date }
  // 3. Push to array
  // 4. Sort by percentage (highest first)
  // 5. Keep only top 10
  // 6. Save to localStorage using JSON.stringify()
  saveHighScore() {
    let highScores = this.getHighScores();

    let newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString(),
    };

    highScores.push(newScore);

    highScores.sort((a, b) => b.percentage - a.percentage);

    highScores = highScores.slice(0, 10);

    localStorage.setItem("quizHighScores", JSON.stringify(highScores));
  }

  // TODO: Create getHighScores() method
  // 1. Get from localStorage using 'quizHighScores' key
  // 2. Parse JSON
  // 3. Return array (or empty array if nothing saved)
  // Wrap in try/catch for safety
  getHighScores() {
    try {
      let savedScores = localStorage.getItem("quizHighScores");

      if (!savedScores) {
        return [];
      }

      return JSON.parse(savedScores);
    } catch (error) {
      console.log("Error reading high scores");
      return [];
    }
  }

  // TODO: Create isHighScore() method
  // Return true if:
  // - Less than 10 saved, OR
  // - Current percentage beats the lowest saved score
  isHighScore() {
    let highScores = this.getHighScores();
    let currentPercentage = this.getScorePercentage();

    if (highScores.length < 10) {
      return true;
    }

    let lowestScore = highScores[highScores.length - 1].percentage;
    return currentPercentage > lowestScore;
  }

  // TODO: Create endQuiz() method
  // 1. Calculate percentage
  // 2. Check if it's a high score
  // 3. If yes, save it (BEFORE getting high scores for display)
  // 4. Get high scores (AFTER saving)
  // 5. Return HTML string for results screen
  //    (See index.html for the HTML structure to use)
  endQuiz() {
    let percentage = this.getScorePercentage();
    let isHigh = this.isHighScore();

    if (isHigh) {
      this.saveHighScore();
    }

    let highScores = this.getHighScores();

    let leaderboardHTML = highScores
      .map((player, index) => {
        let medal = "";
        if (index === 0) medal = "gold";
        else if (index === 1) medal = "silver";
        else if (index === 2) medal = "bronze";

        return `
        <li class="leaderboard-item ${medal}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${player.name}</span>
          <span class="leaderboard-score">${player.percentage}%</span>
        </li>
      `;
      })
      .join("");

    let newRecordHTML = isHigh
      ? `
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
    `
      : "";

    return `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>

      <p class="results-score-display">
        ${this.score}/${this.numberOfQuestions}
      </p>

      <p class="results-percentage">
        ${percentage}% Accuracy
      </p>

      ${newRecordHTML}

      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>

        <ul class="leaderboard-list">
          ${leaderboardHTML}
        </ul>
      </div>

      <div class="action-buttons">
        <button class="btn-restart">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>
  `;
  }
}

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test
// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test
// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test

// let quiz = new Quiz("9", "easy", 5, "Aya");
// quiz
//   .getQuestions()
//   .then((questions) => {
//     console.log("Got questions:", questions);
//   })
//   .catch((err) => {
//     console.log("Error:", err);
//   });

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test

// let quiz2 = new Quiz("9", "easy", 5, "Aya");

// quiz2.incrementScore();
// quiz2.incrementScore();

// console.log(quiz2.score);

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test

// let quiz = new Quiz("9", "easy", 5, "Aya");

// quiz.getQuestions().then(() => {
//   console.log(quiz.getCurrentQuestion());
// });

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test

// console.log(quiz.currentQuestionIndex);

// quiz.nextQuestion();
// console.log(quiz.currentQuestionIndex);

// quiz.nextQuestion();
// quiz.nextQuestion();
// quiz.nextQuestion();
// quiz.nextQuestion();

// console.log(quiz.currentQuestionIndex);

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&& test

// let quiz = new Quiz("9", "easy", 5, "Aya");

// quiz.score = 4;
// console.log(quiz.getScorePercentage());
