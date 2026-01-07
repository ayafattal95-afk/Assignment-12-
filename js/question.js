/**
 * ============================================
 * QUESTION CLASS
 * ============================================
 *
 * This class handles displaying and interacting with a single question.
 *
 * PROPERTIES TO CREATE:
 * - quiz (Quiz) - Reference to the Quiz instance
 * - container (HTMLElement) - DOM element to render into
 * - onQuizEnd (Function) - Callback when quiz ends
 * - questionData (object) - Current question from quiz.getCurrentQuestion()
 * - index (number) - Current question index
 * - question (string) - The decoded question text
 * - correctAnswer (string) - The decoded correct answer
 * - category (string) - The decoded category name
 * - wrongAnswers (array) - Decoded incorrect answers
 * - allAnswers (array) - Shuffled array of all answers
 * - answered (boolean) - Has user answered? Starts false
 * - timerInterval (number) - The setInterval ID
 * - timeRemaining (number) - Seconds left, starts at 30 seconds
 *
 * METHODS TO IMPLEMENT:
 * - constructor(quiz, container, onQuizEnd)
 * - decodeHtml(html) - Decode HTML entities like &amp;
 * - shuffleAnswers() - Shuffle answers randomly
 * - getProgress() - Calculate progress percentage
 * - displayQuestion() - Render the question HTML
 * - addEventListeners() - Add click handlers to answers
 * - removeEventListeners() - Cleanup handlers
 * - startTimer() - Start countdown
 * - stopTimer() - Stop countdown
 * - handleTimeUp() - When timer reaches 0
 * - checkAnswer(choiceElement) - Check if answer is correct
 * - highlightCorrectAnswer() - Show correct answer
 * - getNextQuestion() - Load next or show results
 * - animateQuestion(duration) - Transition to next
 *
 * HTML ENTITIES:
 * The API returns text with HTML entities like:
 * - &amp; should become &
 * - &quot; should become "
 * - &#039; should become '
 *
 * Use this trick to decode:
 * const doc = new DOMParser().parseFromString(html, 'text/html');
 * return doc.documentElement.textContent;
 *
 * SHUFFLE ALGORITHM (Fisher-Yates):
 * for (let i = array.length - 1; i > 0; i--) {
 *   const j = Math.floor(Math.random() * (i + 1));
 *   [array[i], array[j]] = [array[j], array[i]];
 * }
 */

import SoundManager from "./sound.js";

let sound = new SoundManager();

export default class Question {
  // TODO: Create constructor(quiz, container, onQuizEnd)
  constructor(quiz, container, onQuizEnd) {
    // 1. Store the three parameters
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;

    // 2. Get question data: this.questionData = quiz.getCurrentQuestion()
    this.questionData = quiz.getCurrentQuestion();

    // 3. Store index: this.index = quiz.currentQuestionIndex
    this.index = quiz.currentQuestionIndex;

    // 4. Decode and store: question, correctAnswer, category
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);

    // 5. Decode wrong answers (use .map())
    this.wrongAnswers = this.questionData.incorrect_answers.map((ans) =>
      this.decodeHtml(ans)
    );

    // 6. Shuffle all answers
    this.allAnswers = this.shuffleAnswers();

    // 7. Initialize: answered = false, timerInterval = null, timeRemaining
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
  }

  // TODO: Create decodeHtml(html) method
  // Use DOMParser to decode HTML entities
  decodeHtml(html) {
    let doc = new DOMParser().parseFromString(html, "text/html");

    return doc.documentElement.textContent;
  }

  // TODO: Create shuffleAnswers() method
  shuffleAnswers() {
    // 1. Combine wrongAnswers and correctAnswer into one array
    const all = [...this.wrongAnswers, this.correctAnswer];

    // 2. Shuffle using Fisher-Yates algorithm
    for (let i = all.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }

    // 3. Return shuffled array
    return all;
  }

  // TODO: Create getProgress() method
  getProgress() {
    // Calculate: ((index + 1) / quiz.numberOfQuestions) * 100
    const progress = ((this.index + 1) / this.quiz.numberOfQuestions) * 100;

    // Round to whole number
    return Math.round(progress);
  }

  // TODO: Create displayQuestion() method
  // 1. Create HTML string for the question card
  //    (See index.html for the structure to use)
  // 2. Use template literals with ${} for dynamic data
  // 3. Set this.container.innerHTML = yourHTML
  // 4. Call this.addEventListeners()
  // 5. Call this.startTimer()
  displayQuestion() {
    let answersHtml = this.allAnswers
      .map(
        (ans, i) => `
      <button class="answer-btn" data-answer="${ans}">
        ${i + 1}. ${ans}
      </button>
    `
      )
      .join("");

    let html = `
 <div class="game-card question-card">

      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label">
            <i class="fa-solid fa-bolt"></i> Progress
          </span>
          <span class="xp-value">
            Question ${this.index + 1}/${this.quiz.numberOfQuestions}
          </span>
        </div>

        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>

        <div class="stat-badge difficulty ${this.quiz.difficulty}">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.quiz.difficulty}</span>
        </div>

        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>

        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        ${answersHtml}
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>

    </div>  `;
    this.container.innerHTML = html;
    this.addEventListeners();
    this.startTimer();
  }

  // TODO: Create addEventListeners() method
  addEventListeners() {
    // 1. Get all answer buttons: document.querySelectorAll('.answer-btn')
    this.answerButtons = this.container.querySelectorAll(".answer-btn");

    // 2. Add click event to each: call this.checkAnswer(button)
    this.answerButtons.forEach((button) => {
      button.addEventListener("click", () => this.checkAnswer(button));
    });

    // 3. Add keyboard support: listen for keys 1-4
    this.keyHandler = (e) => {
      let validKeys = ["1", "2", "3", "4"];
      if (validKeys.includes(e.key)) {
        let index = Number(e.key) - 1;
        if (this.answerButtons[index]) {
          this.checkAnswer(this.answerButtons[index]);
        }
      }
    };
    //    Valid keys are: ['1', '2', '3', '4']
    document.addEventListener("keydown", this.keyHandler);
  }

  // TODO: Create removeEventListeners() method
  removeEventListeners() {
    // Remove any keyboard listeners you added
    document.removeEventListener("keydown", this.keyHandler);
  }

  // TODO: Create startTimer() method
  startTimer() {
    // 1. Get timer display element
    let timerEl = this.container.querySelector(".timer-value");

    // 2. Use setInterval to run every 1000ms (1 second)
    this.timerInterval = setInterval(() => {
      // 3. Decrement timeRemaining
      this.timeRemaining--;

      // 4. Update the display
      timerEl.textContent = this.timeRemaining;

      // 5. If timeRemaining <= 10 seconds, add 'warning' class
      if (this.timeRemaining <= 10) {
        timerEl.parentElement.classList.add("warning");
      }

      // 6. If timeRemaining <= 0, call stopTimer() and handleTimeUp()
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  // TODO: Create stopTimer() method
  // Use clearInterval(this.timerInterval)
  stopTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
  }

  // TODO: Create handleTimeUp() method
  handleTimeUp() {
    // 1. Set answered = true
    this.answered = true;

    // 2. Call removeEventListeners()
    this.removeEventListeners();

    // 3. Show correct answer (add 'correct' class)
    this.highlightCorrectAnswer();

    // 4. Show "TIME'S UP!" message
    let messageEl = document.createElement("div");
    messageEl.className = "time-up-message";
    messageEl.textContent = "TIME'S UP!";
    this.container.appendChild(messageEl);

    // 5. Call animateQuestion() after a delay
    setTimeout(() => {
      this.animateQuestion();
    }, 1500);
  }

  // TODO: Create checkAnswer(choiceElement) method
  checkAnswer(choiceElement) {
    // 1. If already answered, return early
    if (this.answered) return;

    // 2. Set answered = true
    this.answered = true;

    // 3. Stop the timer
    this.stopTimer();

    // 4. Get selected answer from data-answer attribute
    let selectedAnswer = choiceElement.dataset.answer;

    // 5. Compare with correctAnswer (case insensitive)
    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      // 6. If correct: add 'correct' class, call quiz.incrementScore()
      choiceElement.classList.add("correct");
      this.quiz.incrementScore();
      sound.playCorrect();
    } else {
      // 7. If wrong: add 'wrong' class, call highlightCorrectAnswer()
      choiceElement.classList.add("wrong");
      this.highlightCorrectAnswer();
      sound.playWrong();
    }

    // 8. Disable other buttons (add 'disabled' class)
    let allButtons = this.container.querySelectorAll(".answer-btn");
    allButtons.forEach((btn) => btn.classList.add("disabled"));

    // 9. Call animateQuestion()
    this.animateQuestion();
  }

  // TODO: Create highlightCorrectAnswer() method
  highlightCorrectAnswer() {
    const allButtons = this.container.querySelectorAll(".answer-btn");

    // Find the button with correct answer and add 'correct-reveal' class
    allButtons.forEach((btn) => {
      if (
        btn.dataset.answer.toLowerCase() === this.correctAnswer.toLowerCase()
      ) {
        btn.classList.add("correct-reveal");
      }
    });
  }

  // TODO: Create getNextQuestion() method
  getNextQuestion() {
    // 1. Call quiz.nextQuestion()
    let hasNext = this.quiz.nextQuestion();

    // 2. If returns true: create new Question and display it
    if (hasNext) {
      let nextQuestion = new Question(
        this.quiz,
        this.container,
        this.onQuizEnd
      );
      nextQuestion.displayQuestion();
    } else {
      // 3. If returns false: show results using quiz.endQuiz()
      this.container.innerHTML = this.quiz.endQuiz();

      //    Also add click listener to Play Again button
      let playAgainBtn = this.container.querySelector(".btn-restart");
      if (playAgainBtn) {
        playAgainBtn.addEventListener("click", () => {
          if (typeof this.onQuizEnd === "function") {
            this.onQuizEnd();
          }
        });
      }
    }
  }

  // TODO: Create animateQuestion(duration) method
  animateQuestion(duration = 500) {
    // 1. Wait for 1500ms (transition delay)
    setTimeout(() => {
      // 2. Add 'exit' class to question card
      let card = this.container.querySelector(".game-card");
      if (card) card.classList.add("exit");

      // 3. Wait for duration
      setTimeout(() => {
        // 4. Call getNextQuestion()
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}

// ]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]
