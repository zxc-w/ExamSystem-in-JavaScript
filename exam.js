const btn = document.querySelector("#enterExam");
const input = document.querySelector("#studentName");
const timer = document.querySelector("#timer");
let radios;
let seconds = 120;
let time;

let questions;
let currentIndex = 0;
const q_objects = [];

async function loadQuestions() {
  const raw = await fetch("questions.json");
  questions = await raw.json();

  for (let q of questions) {
    q_objects.push(new Question(q.id, q.question, q.options, q.correctAnswer));
  }
}

loadQuestions();

class Question {
  constructor(id, text, choices, correctAnswer) {
    this.id = id;
    this.text = text;
    this.choices = choices;
    this.correctAnswer = correctAnswer;
    this.isCorrect = false;
    this.selectedChoice = null;
  }

  checkAnswer(selectedAnswer) {
    return this.correctAnswer == selectedAnswer;
  }
}

function isValid(name) {
  if (name.trim().length == 0) return false;
  return true;
}

function getSelectedIndex() {
  const index = radios.findIndex((elm) => elm.checked);
  q_objects[currentIndex].selectedChoice =
    index == -1 ? null : radios[index].value;
  return index;
}

function checkAnswer() {
  const question = q_objects[currentIndex];
  const selected = getSelectedIndex();

  if (selected == -1) return;
  else if (question.checkAnswer(question.selectedChoice))
    question.isCorrect = true;
  else {
    question.isCorrect = false;
    question.selectedChoice = question.selectedChoice;
  }
}

function calculateResult() {
  let total = 0;
  let unanswered_ids = [];
  checkAnswer();
  for (let q of q_objects) {
    if (q.selectedChoice == null) unanswered_ids.push(q.id);
    if (q.isCorrect) total++;
  }

  if (unanswered_ids.length != 0 && seconds != 0) {
    alert(
      `You haven't answered the following question numbers: ${unanswered_ids.join(", ")}`,
    );
    return;
  }

  let result = (total / q_objects.length) * 100;
  const resElm = document.querySelector("#result");

  if (result >= 50) {
    resElm.textContent = `Congrats! You passed. (${result.toFixed(2)}%)`;
    resElm.style.color = "seagreen";
  } else {
    resElm.textContent = `Looks like you didn't pass :( (${result.toFixed(2)}%)`;
    resElm.style.color = `red`;
  }

  resElm.style.visibility = "visible";
  document.querySelector("#prev").disabled = true;
  document.querySelector("#next").disabled = true;
  clearInterval(time);

  let wrong_answers = q_objects.filter((q) => !q.isCorrect);

  for (let wrong_answer of wrong_answers) {
    const answer = document.createElement("li");
    answer.innerHTML = `${wrong_answer.id}. ${wrong_answer.text} ( '${wrong_answer.selectedChoice}' ===> <span style='color: green;'>'${wrong_answer.correctAnswer}'</span> )`;
    answer.style.color = "red";
    document.querySelector("ul").appendChild(answer);
  }
}

function displayQuestion(question) {
  radios.forEach((radio) => (radio.checked = false));
  const q_text = document.querySelector("#q_text");
  const answers = document.querySelectorAll('input[type="radio"]');
  const labels = document.querySelectorAll("label");

  for (let i = 0; i < question.choices.length; i++) {
    let choice = question.choices[i];
    answers[i].id = choice;
    answers[i].value = choice;
    labels[i].setAttribute("for", choice);
    labels[i].textContent = choice;
  }

  if (question.selectedChoice !== null) {
    radios.forEach((elm) => {
      if (elm.value == question.selectedChoice) elm.checked = true;
    });
  }

  q_text.textContent = `${question.id}. ${question.text}`;
}

function displayNext() {
  currentIndex++;
  if (currentIndex >= q_objects.length) currentIndex = q_objects.length - 1;
  let currentQuestion = q_objects[currentIndex];
  displayQuestion(currentQuestion);
  if (currentIndex == q_objects.length - 1) {
    const next = document.querySelector("#next");
    next.textContent = "Submit";
    next.onclick = calculateResult;
  }
  document.querySelector("#prev").style.visibility = "visible";
}

function displayPrevious() {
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
  let minutes = Math.floor(seconds / 60);
  let second = seconds % 60;

  timer.textContent = `${minutes.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")}`;

  const question = q_objects[currentIndex];

  const q_text = document.createElement("p");
  q_text.textContent = `${question.id}. ${question.text}`;
  q_text.id = "q_text";

  document.body.innerHTML = "";
  document.body.appendChild(header);
  document.body.appendChild(timer);
  document.body.appendChild(q_text);

  for (let choice of question.choices) {
    const ans = document.createElement("input");
    ans.type = "radio";
    ans.name = "choice";
    ans.value = choice;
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

  radios = Array.from(document.querySelectorAll('input[type="radio"]'));
  radios.forEach((radio) => radio.addEventListener("change", checkAnswer));

  let wrong_answers = document.createElement("ul");
  document.body.appendChild(wrong_answers);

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
  if (q_objects.length == 0) {
    alert("Questions are still loading, please wait..");
    return;
  }

  if (isValid(input.value)) {
    displayInitial();
  } else alert("Please enter your name before starting the exam");
}

btn.addEventListener("click", startExam);
