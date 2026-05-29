const timeDisplay = document.getElementById("timeDisplay");
const lapTimer = document.getElementById("lapTimer");
const lapCount = document.getElementById("lapCount");
const startBtn = document.getElementById("startBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const clearLapsBtn = document.getElementById("clearLapsBtn");
const lapsList = document.getElementById("lapsList");
const ringProgress = document.querySelector(".ring-progress");

let isRunning = false;
let startTime = 0;
let elapsed = 0;
let lapStart = 0;
let rafId = null;
let lapCounter = 0;

const RING_CIRCUMFERENCE = 2 * Math.PI * 84;
ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;

const formatTime = (ms) => {
  const totalMs = Math.max(ms, 0);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const centiseconds = Math.floor((totalMs % 1000) / 10);

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(
    centiseconds
  ).padStart(2, "0")}`;
};

const updateRing = (ms) => {
  const cycleMs = 60000;
  const progress = (ms % cycleMs) / cycleMs;
  ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - progress)}`;
};

const updateDisplay = () => {
  const now = performance.now();
  const totalElapsed = elapsed + (isRunning ? now - startTime : 0);
  const lapElapsed = totalElapsed - lapStart;

  timeDisplay.textContent = formatTime(totalElapsed);
  lapTimer.textContent = formatTime(lapElapsed);
  updateRing(totalElapsed);

  if (isRunning) {
    rafId = requestAnimationFrame(updateDisplay);
  }
};

const setButtons = () => {
  startBtn.textContent = isRunning ? "Pause" : "Start";
  lapBtn.disabled = !isRunning;
  resetBtn.disabled = !isRunning && elapsed === 0;
  clearLapsBtn.disabled = lapCounter === 0;
};

const start = () => {
  if (isRunning) {
    elapsed += performance.now() - startTime;
    isRunning = false;
    cancelAnimationFrame(rafId);
  } else {
    startTime = performance.now();
    isRunning = true;
    rafId = requestAnimationFrame(updateDisplay);
  }
  setButtons();
};

const reset = () => {
  isRunning = false;
  elapsed = 0;
  lapStart = 0;
  startTime = 0;
  cancelAnimationFrame(rafId);
  timeDisplay.textContent = "00:00.00";
  lapTimer.textContent = "00:00.00";
  ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  setButtons();
};

const addLap = () => {
  if (!isRunning) {
    return;
  }

  const now = performance.now();
  const totalElapsed = elapsed + (now - startTime);
  const lapElapsed = totalElapsed - lapStart;
  lapStart = totalElapsed;

  lapCounter += 1;
  lapCount.textContent = lapCounter;

  if (lapsList.querySelector(".placeholder")) {
    lapsList.innerHTML = "";
  }

  const item = document.createElement("li");
  const label = document.createElement("span");
  const time = document.createElement("span");

  label.className = "lap-label";
  label.textContent = `Lap ${lapCounter}`;
  time.className = "lap-time";
  time.textContent = formatTime(lapElapsed);

  item.append(label, time);
  lapsList.prepend(item);
  setButtons();
};

const clearLaps = () => {
  lapCounter = 0;
  lapCount.textContent = "0";
  lapsList.innerHTML = "<li class=\"placeholder\">No laps yet. Hit Lap to capture a split.</li>";
  setButtons();
};

startBtn.addEventListener("click", start);
lapBtn.addEventListener("click", addLap);
resetBtn.addEventListener("click", reset);
clearLapsBtn.addEventListener("click", clearLaps);

setButtons();
updateDisplay();
