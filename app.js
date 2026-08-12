// ===== ระบบแจ้งงาน (Work Order) =====
// เก็บข้อมูลไว้ใน localStorage ของเบราว์เซอร์

const STORE_KEY = "workorders";
let tasks = load();
let currentFilter = "all";

// --- โหลด / บันทึก ---
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
  } catch {
    return [];
  }
}
function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(tasks));
}

// --- เพิ่มงาน ---
function addTask() {
  const title = document.getElementById("title").value.trim();
  const reporter = document.getElementById("reporter").value.trim();
  const priority = document.getElementById("priority").value;
  const detail = document.getElementById("detail").value.trim();

  if (!title) {
    alert("กรุณากรอกหัวข้อ");
    return;
  }

  tasks.unshift({
    id: Date.now(),
    title,
    reporter: reporter || "ไม่ระบุ",
    priority,
    detail,
    done: false,
    createdAt: new Date().toLocaleString("th-TH"),
  });

  save();
  clearForm();
  render();
}

function clearForm() {
  ["title", "reporter", "detail"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  document.getElementById("priority").value = "medium";
}

// --- สลับสถานะ / ลบ ---
function toggleDone(id) {
  const t = tasks.find((t) => t.id === id);
  if (t) t.done = !t.done;
  save();
  render();
}
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  save();
  render();
}

// --- แสดงผล ---
const PRIORITY_LABEL = { high: "สูง", medium: "ปานกลาง", low: "ต่ำ" };

function render() {
  const list = document.getElementById("taskList");
  const empty = document.getElementById("empty");

  const filtered = tasks.filter((t) => {
    if (currentFilter === "open") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });

  list.innerHTML = "";
  empty.style.display = filtered.length ? "none" : "block";

  filtered.forEach((t) => {
    const li = document.createElement("li");
    li.className = "task" + (t.done ? " done" : "");
    li.innerHTML = `
      <input type="checkbox" ${t.done ? "checked" : ""}>
      <div class="task-body">
        <div class="task-title">
          ${escapeHtml(t.title)}
          <span class="badge ${t.priority}">${PRIORITY_LABEL[t.priority]}</span>
        </div>
        ${t.detail ? `<div class="task-meta">${escapeHtml(t.detail)}</div>` : ""}
        <div class="task-meta">ผู้แจ้ง: ${escapeHtml(t.reporter)} • ${t.createdAt}</div>
      </div>
      <button class="del" title="ลบ">🗑️</button>
    `;

    li.querySelector("input").addEventListener("change", () => toggleDone(t.id));
    li.querySelector(".del").addEventListener("click", () => deleteTask(t.id));
    list.appendChild(li);
  });

  updateStats();
}

function updateStats() {
  const done = tasks.filter((t) => t.done).length;
  document.getElementById("statAll").textContent = tasks.length;
  document.getElementById("statDone").textContent = done;
  document.getElementById("statOpen").textContent = tasks.length - done;
}

// ป้องกัน XSS แบบง่าย
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// --- ผูก event ---
document.getElementById("addBtn").addEventListener("click", addTask);

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelector(".chip.active").classList.remove("active");
    chip.classList.add("active");
    currentFilter = chip.dataset.filter;
    render();
  });
});

// เริ่มต้น
render();
