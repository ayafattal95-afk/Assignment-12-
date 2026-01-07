/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================
 *
 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 *
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 *
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */

import Quiz from "./quiz.js";
import Question from "./question.js";

// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()
let quizOptionsForm = document.getElementById("quizOptions");
let playerNameInput = document.getElementById("playerName");
let categoryInput = document.getElementById("categoryMenu");
let difficultyOptions = document.getElementById("difficultyOptions");
let questionsNumber = document.getElementById("questionsNumber");
let startQuizBtn = document.getElementById("startQuiz");
let questionsContainer = document.querySelector(".questions-container");

// ============================================
// TODO: Create variable to store current quiz
// ============================================
let currentQuiz = null;

// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure
function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <p>Loading questions...</p>
    </div>
  `;
}

// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay
function hideLoading() {
  let loading = document.querySelector(".loading-overlay");

  if (loading) {
    loading.remove();
  }
}

// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()
function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;

  let retryBtn = document.querySelector(".retry-btn");
  retryBtn.addEventListener("click", resetToStart);
}

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)
function validateForm() {
  let value = Number(questionsNumber.value);

  if (!value) {
    return {
      isValid: false,
      error: "Please enter the number of questions.",
    };
  }

  if (value < 1) {
    return {
      isValid: false,
      error: "Minimum number of questions is 1.",
    };
  }

  if (value > 50) {
    return {
      isValid: false,
      error: "Maximum number of questions is 50.",
    };
  }

  return {
    isValid: true,
    error: null,
  };
}

// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect
function showFormError(message) {
  let oldError = document.querySelector(".form-error");
  if (oldError) oldError.remove();

  let errorDiv = document.createElement("div");
  errorDiv.className = "form-error";
  errorDiv.innerHTML = `
    <i class="fa-solid fa-circle-exclamation"></i>
    ${message}
  `;

  quizOptionsForm.insertBefore(errorDiv, startQuizBtn);

  setTimeout(() => {
    errorDiv.classList.add("fade-out");
    setTimeout(() => errorDiv.remove(), 500);
  }, 3000);
}

// ============================================
// TODO: Create resetToStart() function
// ============================================
function resetToStart() {
  // 1. Clear questionsContainer
  questionsContainer.innerHTML = "";

  // 2. Reset form values
  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyOptions.value = "easy";
  questionsNumber.value = 10;

  // 3. Show the form (remove 'hidden' class)
  quizOptionsForm.classList.remove("hidden");

  // 4. Set currentQuiz = null
  currentQuiz = null;
}

// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
async function startQuiz() {
  // 1. Validate the form
  let validation = validateForm();
  // 2. If not valid, show error and return
  if (!validation.isValid) {
    showFormError(validation.error);
    return;
  }

  // 3. Get form values:
  //- playerName (use 'Player' if empty)
  //- category
  //- difficulty
  //- numberOfQuestions
  let playerName = playerNameInput.value || "Player";
  let category = categoryInput.value;
  let difficulty = difficultyOptions.value;
  let numberOfQuestions = Number(questionsNumber.value);

  // 4. Create new Quiz instance
  currentQuiz = new Quiz(category, difficulty, numberOfQuestions, playerName);

  // 5. Hide the form (add 'hidden' class)
  quizOptionsForm.classList.add("hidden");

  // 6. Show loading spinner
  showLoading();

  // 7. Try to fetch questions:
  try {
    //- await currentQuiz.getQuestions()
    let questions = await currentQuiz.getQuestions();

    // - Hide loading
    hideLoading();

    // - Check if questions exist
    if (!questions || questions.length === 0) {
      showError("No questions found for this selection. Try another one!");
      return;
    }

    // 8. Catch any errors:
    //- Hide loading
    //- Show error message
    new Question(
      currentQuiz,
      questionsContainer,
      resetToStart
    ).displayQuestion();
  } catch (err) {
    hideLoading();
    showError("Something went wrong while loading questions. Try again!");
    console.log(err);
  }
}
// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
startQuizBtn.addEventListener("click", startQuiz);

// 2. questionsNumber keydown -> if Enter, call startQuiz()
questionsNumber.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    startQuiz();
  }
});

// ? &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
