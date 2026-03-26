const apiBase = "http://localhost:5000/api";

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const roleSelect = document.getElementById("role");
const childProfileFields = document.getElementById("childProfileFields");
const authMessage = document.getElementById("authMessage");
const dashboard = document.getElementById("dashboard");
const authCard = document.querySelector(".auth-card");
const dashGreeting = document.getElementById("dashGreeting");
const dashRole = document.getElementById("dashRole");
const logoutBtn = document.getElementById("logoutBtn");
const dbStatus = document.getElementById("dbStatus");

const filterGrade = document.getElementById("filterGrade");
const loadModulesBtn = document.getElementById("loadModulesBtn");
const modulesList = document.getElementById("modulesList");

const reportAnon = document.getElementById("reportAnon");
const reportCategory = document.getElementById("reportCategory");
const reportSeverity = document.getElementById("reportSeverity");
const reportText = document.getElementById("reportText");
const sendReportBtn = document.getElementById("sendReportBtn");
const reportMessage = document.getElementById("reportMessage");

const messageTo = document.getElementById("messageTo");
const messageBody = document.getElementById("messageBody");
const sendMessageBtn = document.getElementById("sendMessageBtn");
const messagesList = document.getElementById("messagesList");

const loadProgressBtn = document.getElementById("loadProgressBtn");
const progressList = document.getElementById("progressList");

let authToken = "";
let currentUser = null;

function setAuthState(token, user) {
  authToken = token || "";
  currentUser = user || null;
  if (authToken && currentUser) {
    authCard.classList.add("hidden");
    dashboard.classList.remove("hidden");
    dashGreeting.textContent = "Hello, " + (currentUser.name || "friend");
    dashRole.textContent = "You are signed in as " + currentUser.role;
  } else {
    dashboard.classList.add("hidden");
    authCard.classList.remove("hidden");
    dashGreeting.textContent = "";
    dashRole.textContent = "";
  }
}

function setAuthMessage(text, type) {
  authMessage.textContent = text || "";
  authMessage.classList.remove("error", "ok");
  if (type === "error") {
    authMessage.classList.add("error");
  } else if (type === "ok") {
    authMessage.classList.add("ok");
  }
}

function setReportMessage(text, type) {
  reportMessage.textContent = text || "";
  reportMessage.classList.remove("error", "ok");
  if (type === "error") {
    reportMessage.classList.add("error");
  } else if (type === "ok") {
    reportMessage.classList.add("ok");
  }
}

function setDbStatus(status, label) {
  dbStatus.textContent = label;
  dbStatus.classList.remove("badge-warning", "badge-ok", "badge-error");
  if (status === "ok") {
    dbStatus.classList.add("badge-ok");
  } else if (status === "error") {
    dbStatus.classList.add("badge-error");
  } else {
    dbStatus.classList.add("badge-warning");
  }
}

async function checkHealth() {
  try {
    const res = await fetch(apiBase.replace("/api", "") + "/api/health");
    if (!res.ok) {
      setDbStatus("error", "Backend problem");
      return;
    }
    const data = await res.json();
    if (data.db === "connected") {
      setDbStatus("ok", "Safe and connected");
    } else {
      setDbStatus("error", "Database not ready");
    }
  } catch (e) {
    setDbStatus("error", "Cannot reach server");
  }
}

loginTab.addEventListener("click", () => {
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  setAuthMessage("");
});

registerTab.addEventListener("click", () => {
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  setAuthMessage("");
});

roleSelect.addEventListener("change", () => {
  if (roleSelect.value === "child") {
    childProfileFields.style.display = "flex";
  } else {
    childProfileFields.style.display = "none";
  }
});

loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  setAuthMessage("Signing in...", "ok");
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const name = document.getElementById("loginName").value.trim();
  const role = roleSelect.value;
  try {
    let res = await fetch(apiBase + "/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (res.status === 400) {
      if (name) {
        res = await fetch(apiBase + "/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role })
        });
      }
    }
    if (!res.ok) {
      setAuthMessage("Could not login or register", "error");
      return;
    }
    const data = await res.json();
    setAuthState(data.token, data.user);
    setAuthMessage("");
  } catch (err) {
    setAuthMessage("Network error, try again", "error");
  }
});

registerForm.addEventListener("submit", async e => {
  e.preventDefault();
  setAuthMessage("Creating account...", "ok");
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();
  const role = roleSelect.value;
  const childProfile = role === "child" ? {
    age: document.getElementById("childAge").value || undefined,
    grade: document.getElementById("childGrade").value || undefined
  } : undefined;
  try {
    const res = await fetch(apiBase + "/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, childProfile })
    });
    if (!res.ok) {
      setAuthMessage("Registration failed", "error");
      return;
    }
    const data = await res.json();
    setAuthState(data.token, data.user);
    setAuthMessage("");
  } catch (err) {
    setAuthMessage("Network error, try again", "error");
  }
});

logoutBtn.addEventListener("click", () => {
  setAuthState("", null);
});

loadModulesBtn.addEventListener("click", async () => {
  if (!authToken) {
    return;
  }
  modulesList.innerHTML = "";
  const grade = filterGrade.value;
  const query = grade ? "?gradeLevel=" + encodeURIComponent(grade) : "";
  try {
    const res = await fetch(apiBase + "/learning" + query, {
      headers: { Authorization: "Bearer " + authToken }
    });
    if (!res.ok) {
      return;
    }
    const modules = await res.json();
    if (!modules.length) {
      const li = document.createElement("li");
      li.textContent = "No lessons yet.";
      modulesList.appendChild(li);
      return;
    }
    modules.forEach(m => {
      const li = document.createElement("li");
      li.textContent = m.title + (m.gradeLevel ? " (" + m.gradeLevel + ")" : "");
      modulesList.appendChild(li);
    });
  } catch (e) {
  }
});

sendReportBtn.addEventListener("click", async () => {
  if (!authToken) {
    setReportMessage("Please login as a child first", "error");
    return;
  }
  if (!currentUser || currentUser.role !== "child") {
    setReportMessage("Reports are for child accounts", "error");
    return;
  }
  const description = reportText.value.trim();
  if (!description) {
    setReportMessage("Please share what happened", "error");
    return;
  }
  setReportMessage("Sending report...", "ok");
  try {
    const res = await fetch(apiBase + "/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + authToken
      },
      body: JSON.stringify({
        isAnonymous: reportAnon.checked,
        category: reportCategory.value || undefined,
        description,
        severity: reportSeverity.value
      })
    });
    if (!res.ok) {
      setReportMessage("Could not send report", "error");
      return;
    }
    reportText.value = "";
    setReportMessage("Report sent. A trusted adult will review it.", "ok");
  } catch (e) {
    setReportMessage("Network error, try again", "error");
  }
});

async function refreshMessages() {
  if (!authToken) {
    return;
  }
  messagesList.innerHTML = "";
  try {
    const res = await fetch(apiBase + "/messages", {
      headers: { Authorization: "Bearer " + authToken }
    });
    if (!res.ok) {
      return;
    }
    const messages = await res.json();
    messages.forEach(m => {
      const li = document.createElement("li");
      const from = m.from === currentUser.id ? "You" : "Friend";
      li.textContent = from + ": " + m.body;
      messagesList.appendChild(li);
    });
  } catch (e) {
  }
}

sendMessageBtn.addEventListener("click", async () => {
  if (!authToken) {
    return;
  }
  const to = messageTo.value.trim();
  const body = messageBody.value.trim();
  if (!to || !body) {
    return;
  }
  try {
    const res = await fetch(apiBase + "/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + authToken
      },
      body: JSON.stringify({ to, body })
    });
    if (!res.ok) {
      return;
    }
    messageBody.value = "";
    await refreshMessages();
  } catch (e) {
  }
});

loadProgressBtn.addEventListener("click", async () => {
  if (!authToken || !currentUser || currentUser.role !== "child") {
    return;
  }
  progressList.innerHTML = "";
  try {
    const res = await fetch(apiBase + "/progress/me", {
      headers: { Authorization: "Bearer " + authToken }
    });
    if (!res.ok) {
      return;
    }
    const rows = await res.json();
    if (!rows.length) {
      const li = document.createElement("li");
      li.textContent = "No progress tracked yet.";
      progressList.appendChild(li);
      return;
    }
    rows.forEach(r => {
      const li = document.createElement("li");
      const title = r.module && r.module.title ? r.module.title : "Lesson";
      const completion = r.completion != null ? r.completion + "%" : "unknown";
      li.textContent = title + " • " + completion;
      progressList.appendChild(li);
    });
  } catch (e) {
  }
});

setAuthState("", null);
checkHealth();
setInterval(checkHealth, 20000);

