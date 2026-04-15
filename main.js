const STORAGE_KEY = "routine_and_schedule_v1";

const scheduleForm = document.getElementById("schedule-form");
const scheduleTitleInput = document.getElementById("schedule-title");
const scheduleDateInput = document.getElementById("schedule-date");
const scheduleTimeInput = document.getElementById("schedule-time");
const scheduleList = document.getElementById("schedule-list");

const habitForm = document.getElementById("habit-form");
const habitNameInput = document.getElementById("habit-name");
const habitList = document.getElementById("habit-list");
const habitProgressBar = document.getElementById("habit-progress-bar");
const habitProgressText = document.getElementById("habit-progress-text");
const todayLabel = document.getElementById("today-label");
const calendarTitle = document.getElementById("calendar-title");
const calendarGrid = document.getElementById("calendar-grid");
const prevMonthBtn = document.getElementById("prev-month-btn");
const nextMonthBtn = document.getElementById("next-month-btn");

const state = loadState();
const now = new Date();
let calendarYear = now.getFullYear();
let calendarMonth = now.getMonth();

renderAll();
renderTodayLabel();

prevMonthBtn.addEventListener("click", () => {
  calendarMonth -= 1;
  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear -= 1;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  calendarMonth += 1;
  if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear += 1;
  }
  renderCalendar();
});

scheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = scheduleTitleInput.value.trim();
  const date = scheduleDateInput.value;
  const time = scheduleTimeInput.value;

  if (!title || !date || !time) return;

  state.schedules.unshift({
    id: crypto.randomUUID(),
    title,
    date,
    time,
    done: false,
  });

  saveState();
  renderSchedules();
  renderCalendar();
  scheduleForm.reset();
});

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = habitNameInput.value.trim();
  if (!name) return;

  state.habits.unshift({
    id: crypto.randomUUID(),
    name,
    checked: false,
  });

  saveState();
  renderHabits();
  habitForm.reset();
});

function renderAll() {
  renderSchedules();
  renderHabits();
  renderCalendar();
}

function renderSchedules() {
  scheduleList.innerHTML = "";

  if (state.schedules.length === 0) {
    scheduleList.innerHTML = `<li class="item"><div class="item-left"><div class="item-meta">등록된 일정이 없습니다.</div></div></li>`;
    return;
  }

  state.schedules.forEach((item) => {
    const li = document.createElement("li");
    li.className = `item ${item.done ? "done" : ""}`;

    li.innerHTML = `
      <div class="item-left">
        <div class="item-title">${escapeHtml(item.title)}</div>
        <div class="item-meta">${item.date} ${item.time}</div>
      </div>
      <div class="actions">
        <button class="toggle-btn" data-id="${item.id}">${item.done ? "완료 취소" : "완료"}</button>
        <button class="delete-btn" data-id="${item.id}">삭제</button>
      </div>
    `;

    const toggleBtn = li.querySelector(".toggle-btn");
    const deleteBtn = li.querySelector(".delete-btn");

    toggleBtn.addEventListener("click", () => {
      item.done = !item.done;
      saveState();
      renderSchedules();
      renderCalendar();
    });

    deleteBtn.addEventListener("click", () => {
      state.schedules = state.schedules.filter((schedule) => schedule.id !== item.id);
      saveState();
      renderSchedules();
      renderCalendar();
    });

    scheduleList.appendChild(li);
  });
}

function renderHabits() {
  habitList.innerHTML = "";

  if (state.habits.length === 0) {
    habitList.innerHTML = `<li class="item"><div class="item-left"><div class="item-meta">등록된 루틴이 없습니다.</div></div></li>`;
    updateProgress(0, 0);
    return;
  }

  state.habits.forEach((habit) => {
    const li = document.createElement("li");
    li.className = `item ${habit.checked ? "done" : ""}`;

    li.innerHTML = `
      <div class="item-left">
        <div class="item-title">${escapeHtml(habit.name)}</div>
        <div class="item-meta">${habit.checked ? "오늘 완료됨" : "진행 중"}</div>
      </div>
      <div class="actions">
        <button class="toggle-btn">${habit.checked ? "체크 해제" : "체크"}</button>
        <button class="delete-btn">삭제</button>
      </div>
    `;

    const [toggleBtn, deleteBtn] = li.querySelectorAll("button");

    toggleBtn.addEventListener("click", () => {
      habit.checked = !habit.checked;
      saveState();
      renderHabits();
    });

    deleteBtn.addEventListener("click", () => {
      state.habits = state.habits.filter((item) => item.id !== habit.id);
      saveState();
      renderHabits();
    });

    habitList.appendChild(li);
  });

  const checkedCount = state.habits.filter((item) => item.checked).length;
  updateProgress(checkedCount, state.habits.length);
}

function updateProgress(doneCount, totalCount) {
  const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
  habitProgressBar.style.width = `${percent}%`;
  habitProgressText.textContent = `${percent}% 완료`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { schedules: [], habits: [] };

    const parsed = JSON.parse(raw);
    return {
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
    };
  } catch {
    return { schedules: [], habits: [] };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderTodayLabel() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  todayLabel.textContent = `${y}.${m}.${d}`;
}

function renderCalendar() {
  const monthText = `${calendarYear}년 ${calendarMonth + 1}월`;
  calendarTitle.textContent = monthText;
  calendarGrid.innerHTML = "";

  const firstDay = new Date(calendarYear, calendarMonth, 1);
  const firstWeekday = firstDay.getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const prevMonthDays = new Date(calendarYear, calendarMonth, 0).getDate();
  const totalCells = 42;
  const today = new Date();

  for (let index = 0; index < totalCells; index += 1) {
    const cell = document.createElement("div");
    cell.className = "day-cell";

    let dayNumber;
    let cellMonth = calendarMonth;
    let cellYear = calendarYear;
    let isMuted = false;

    if (index < firstWeekday) {
      dayNumber = prevMonthDays - firstWeekday + index + 1;
      cellMonth -= 1;
      isMuted = true;
      if (cellMonth < 0) {
        cellMonth = 11;
        cellYear -= 1;
      }
    } else if (index >= firstWeekday + daysInMonth) {
      dayNumber = index - (firstWeekday + daysInMonth) + 1;
      cellMonth += 1;
      isMuted = true;
      if (cellMonth > 11) {
        cellMonth = 0;
        cellYear += 1;
      }
    } else {
      dayNumber = index - firstWeekday + 1;
    }

    if (isMuted) cell.classList.add("muted");

    const cellDate = `${cellYear}-${String(cellMonth + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
    const schedules = state.schedules.filter((item) => item.date === cellDate);

    const isToday =
      today.getFullYear() === cellYear &&
      today.getMonth() === cellMonth &&
      today.getDate() === dayNumber;
    if (isToday) cell.classList.add("today");

    const dotWrap = document.createElement("div");
    dotWrap.className = "schedule-dot-wrap";

    schedules.slice(0, 6).forEach((item) => {
      const dot = document.createElement("span");
      dot.className = `schedule-dot ${item.done ? "done" : ""}`;
      dot.title = `${item.time} ${item.title}`;
      dotWrap.appendChild(dot);
    });

    const top = document.createElement("div");
    top.className = "day-top";
    top.innerHTML = `<span>${dayNumber}</span>`;

    if (schedules.length > 6) {
      const remain = document.createElement("span");
      remain.textContent = `+${schedules.length - 6}`;
      top.appendChild(remain);
    }

    cell.appendChild(top);
    cell.appendChild(dotWrap);
    calendarGrid.appendChild(cell);
  }
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
