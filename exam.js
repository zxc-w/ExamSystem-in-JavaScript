const btn = document.querySelector("#enterExam");
const input = document.querySelector("#studentName");
const timer = document.querySelector("#timer");
let seconds = 120;
let time;

const questions = [
  {
    id: 1,
    question:
      "Which keyword is used to declare a variable that cannot be reassigned?",
    answers: ["var", "let", "const", "static"],
    correctAnswer: 2,
  },
  {
    id: 2,
    question: "Which method is used to print something to the browser console?",
    answers: ["console.print()", "console.log()", "print.console()", "log()"],
    correctAnswer: 1,
  },
  {
    id: 3,
    question: "What is the output of typeof 'Hello'?",
    answers: ["number", "boolean", "object", "string"],
    correctAnswer: 3,
  },
  {
    id: 4,
    question: "Which symbol is used for strict equality comparison?",
    answers: ["==", "===", "=", "!="],
    correctAnswer: 1,
  },
  {
    id: 5,
    question: "Which method adds an element to the end of an array?",
    answers: ["push()", "pop()", "shift()", "unshift()"],
    correctAnswer: 0,
  },
  {
    id: 6,
    question: "How do you declare a function in JavaScript?",
    answers: [
      "function = myFunction()",
      "function myFunction()",
      "def myFunction()",
      "create myFunction()",
    ],
    correctAnswer: 1,
  },
  {
    id: 7,
    question: "Which loop executes its code at least once?",
    answers: ["for", "while", "do...while", "for...in"],
    correctAnswer: 2,
  },
  {
    id: 8,
    question: "What does the DOM stand for?",
    answers: [
      "Data Object Model",
      "Document Object Model",
      "Display Object Management",
      "Document Oriented Method",
    ],
    correctAnswer: 1,
  },
  {
    id: 9,
    question: "Which method converts a JSON string into a JavaScript object?",
    answers: [
      "JSON.stringify()",
      "JSON.convert()",
      "JSON.parse()",
      "JSON.object()",
    ],
    correctAnswer: 2,
  },
  {
    id: 10,
    question: "Which keyword is used to create a class in JavaScript?",
    answers: ["object", "class", "constructor", "new"],
    correctAnswer: 1,
  },
  {
    id: 11,
    question: "What is the result of 5 + '5'?",
    answers: ["10", "55", "Error", "NaN"],
    correctAnswer: 1,
  },
  {
    id: 12,
    question: "Which method removes the last element from an array?",
    answers: ["shift()", "slice()", "pop()", "splice()"],
    correctAnswer: 2,
  },
  {
    id: 13,
    question: "What does the 'this' keyword refer to?",
    answers: [
      "The current execution context",
      "The parent HTML element",
      "The last declared variable",
      "The global function only",
    ],
    correctAnswer: 0,
  },
  {
    id: 14,
    question: "Which keyword is used to inherit a class in JavaScript?",
    answers: ["implements", "extends", "inherits", "super"],
    correctAnswer: 1,
  },
  {
    id: 15,
    question:
      "Which array method creates a new array by transforming each element?",
    answers: ["filter()", "forEach()", "map()", "reduce()"],
    correctAnswer: 2,
  },
];

let currentIndex = 0;
const q_objects = [];

class Question {
  constructor(id, text, choices, correctAnswer) {
    this.id = id;
    this.text = text;
    this.choices = choices;
    this.correctAnswerIndex = correctAnswer;
    this.isCorrect = false;
    this.selectedChoice = null;
  }

  checkAnswer(selectedAnswer) {
    return this.correctAnswerIndex == selectedAnswer;
  }
}

for (let q of questions) {
  q_objects.push(new Question(q.id, q.question, q.answers, q.correctAnswer));
}

function isValid(name) {
  if (name.trim().length == 0) return false;
  return true;
}

function getSelectedIndex() {
  const radios = Array.from(document.querySelectorAll('input[type="radio"]'));
  const value = radios.findIndex((elm) => elm.checked);
  q_objects[currentIndex].selectedChoice = value;
  radios.forEach((radio) => (radio.checked = false));
  return value;
}

function checkAnswer() {
  const question = q_objects[currentIndex];
  const selected = getSelectedIndex();

  if (selected == -1) return;
  else if (question.checkAnswer(selected)) question.isCorrect = true;
}

function calculateResult() {
  let total = 0;
  checkAnswer();
  for (let q of q_objects) {
    if (q.isCorrect) total++;
  }

  let result = (total / q_objects.length) * 100;
  result = result.toFixed(2);

  const resElm = document.querySelector("#result");

  if (result >= 50) {
    resElm.textContent = `Congrats! You passed. (${result}%)`;
    resElm.style.color = "seagreen";
  } else {
    resElm.textContent = `Looks like you didn't pass :( (${result}%)`;
    resElm.style.color = `red`;
  }

  resElm.style.visibility = "visible";
  document.querySelector("#prev").disabled = true;
  document.querySelector("#next").disabled = true;
  clearInterval(time);
}

function displayQuestion(question) {
  const q_text = document.querySelector("#q_text");
  const answers = document.querySelectorAll('input[type="radio"');
  const labels = document.querySelectorAll("label");
  const radios = Array.from(document.querySelectorAll('input[type="radio"]'));

  if (question.selectedChoice !== null) {
    radios.forEach((elm, index) => {
      if (index == question.selectedChoice) elm.checked = true;
    });
  }

  for (let i = 0; i < question.choices.length; i++) {
    let choice = question.choices[i];
    answers[i].id = choice;
    labels[i].setAttribute("for", choice);
    labels[i].textContent = choice;
  }

  q_text.textContent = question.text;
}

function displayNext() {
  checkAnswer();
  currentIndex++;
  if (currentIndex >= q_objects.length) currentIndex = q_objects.length - 1;
  let currentQuestion = q_objects[currentIndex];
  displayQuestion(currentQuestion);
  if (currentIndex == q_objects.length - 1) {
    const next = document.querySelector("#next");
    next.textContent = "Submit";
    next.onclick = calculateResult;
  } else {
    const prev = document.querySelector("#prev");
    prev.textContent = "Previous";
  }
  document.querySelector("#prev").style.visibility = "visible";
}

function displayPrevious() {
  checkAnswer();
  currentIndex--;
  if (currentIndex <= 0) {
    document.querySelector("#prev").style.visibility = "hidden";
    currentIndex = 0;
  }
  const next = document.querySelector("#next");
  next.textContent = "Next";
  next.onclick = displayNext;
  let currentQuestion = q_objects[currentIndex];
  displayQuestion(currentQuestion);
}

function displayInitial() {
  const header = document.createElement("h1");
  header.textContent = "JavaScript Exam";

  const timer = document.createElement("p");
  timer.id = "timer";
  let minutes = seconds / 60;
  let second = seconds % 60;

  timer.textContent = `${minutes < 1 ? "00" : minutes.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")}`;

  const question = q_objects[currentIndex];

  const q_text = document.createElement("p");
  q_text.textContent = question.text;
  q_text.id = "q_text";

  document.body.innerHTML = "";
  document.body.appendChild(header);
  document.body.appendChild(timer);
  document.body.appendChild(q_text);

  for (let choice of question.choices) {
    const ans = document.createElement("input");
    ans.type = "radio";
    ans.name = "choice";
    ans.id = choice;

    const label = document.createElement("label");
    label.setAttribute("for", choice);
    label.textContent = choice;

    document.body.appendChild(ans);
    document.body.appendChild(label);
  }

  const prev = document.createElement("button");
  prev.classList.add("btn");
  prev.id = "prev";
  prev.textContent = "Previous";

  const next = document.createElement("button");
  next.classList.add("btn");
  next.id = "next";
  next.textContent = "Next";

  next.onclick = displayNext;
  prev.onclick = displayPrevious;

  prev.style.visibility = "hidden";

  document.body.appendChild(document.createElement("br"));

  const result = document.createElement("p");
  result.id = "result";
  result.style.visibility = "hidden";

  document.body.appendChild(prev);
  document.body.appendChild(next);
  document.body.appendChild(result);

  time = setInterval(() => {
    seconds--;
    if (seconds <= 0) {
      prev.disabled = true;
      next.disabled = true;
      calculateResult();
      alert("Time's up!");
      clearInterval(time);
    }
    let minutes = Math.floor(seconds / 60);
    let second = seconds % 60;

    timer.textContent = `${minutes.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")}`;
  }, 1000);
}

function startExam() {
  if (isValid(input.value)) {
    displayInitial();
  } else alert("Please enter your name before starting the exam");
}

btn.addEventListener("click", startExam);
