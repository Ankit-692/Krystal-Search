import "./style.css";
import "./app.css";

const appEl = document.getElementById("app");
const input = document.getElementById("search");
const resultsShell = document.getElementById("results-shell");
const resultsArea = document.getElementById("results");
let selectedIndex = -1;
let debounceTimer = null;
let searchSeq = 0;
let renderedQuery = "";

function setPanelOpen(isOpen) {
  resultsShell.classList.toggle("open", isOpen);
  appEl.classList.toggle("has-content", isOpen);
}

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getItems() {
  return resultsArea.querySelectorAll(".result-item");
}

function setSelected(index) {
  const items = getItems();
  if (!items.length) {
    selectedIndex = -1;
    return;
  }

  selectedIndex = Math.max(0, Math.min(index, items.length - 1));

  items.forEach((item, i) => {
    item.classList.toggle("active", i === selectedIndex);
  });

  items[selectedIndex].scrollIntoView({ block: "nearest" });
}

function clearPendingSearch() {
  clearTimeout(debounceTimer);
  debounceTimer = null;
  searchSeq += 1;
}

function resetUI() {
  clearPendingSearch();
  input.value = "";
  resultsArea.innerHTML = "";
  selectedIndex = -1;
  renderedQuery = "";
  setPanelOpen(false);
}

function renderIcon(src) {
  if (!src) {
    return `<span class="result-icon-fallback" aria-hidden="true">⬡</span>`;
  }
  return `<img src="${escapeHtml(src)}" alt="" />`;
}

function renderResults(results, isFile) {
  const list = Array.isArray(results) ? results : [];
  selectedIndex = -1;

  if (!list.length) {
    resultsArea.innerHTML = `<div class="status-message">No results found</div>`;
    setPanelOpen(true);
    return;
  }

  resultsArea.innerHTML = list
    .map((item) => {
      const title = isFile ? item.Name : item.Title;
      const path = item.Path || "";
      return `
        <div class="result-item" data-path="${escapeHtml(path)}" data-title="${escapeHtml(title)}">
          <div class="result-icon">${renderIcon(item.Icon)}</div>
          <div class="result-title">${escapeHtml(title)}</div>
          <div class="result-desc">${escapeHtml(path)}</div>
        </div>
      `;
    })
    .join("");

  resultsArea.querySelectorAll(".result-icon img").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        const parent = img.parentElement;
        if (parent) {
          parent.innerHTML = `<span class="result-icon-fallback" aria-hidden="true">⬡</span>`;
        }
      },
      { once: true },
    );
  });

  setPanelOpen(true);
}

async function performSearch(query) {
  const seq = ++searchSeq;
  selectedIndex = -1;

  if (query.length <= 2) {
    resultsArea.innerHTML = "";
    renderedQuery = "";
    setPanelOpen(false);
    return;
  }

  try {
    if (query.startsWith("f:")) {
      const trimmedQuery = query.slice(2).trim();
      if (!trimmedQuery) {
        resultsArea.innerHTML = `<div class="status-message">Type a file name to search...</div>`;
        renderedQuery = "";
        setPanelOpen(true);
        return;
      }
      resultsArea.innerHTML = `<div class="status-message">Searching files...</div>`;
      setPanelOpen(true);
      const results = await window.go.main.App.FileSearch(trimmedQuery);
      if (seq !== searchSeq) return;
      renderResults(results, true);
      renderedQuery = query;
    } else if (query.startsWith("t:")) {
      const trimmedQuery = query.slice(2).trim();
      renderedQuery = query;
      resultsArea.innerHTML = `
        <div class="terminal-block">
          <div class="terminal-output">${trimmedQuery ? "Press Enter to run..." : "Type a command to run..."}</div>
        </div>`;
      setPanelOpen(true);
    } else {
      const results = await window.go.main.App.Search(query);
      if (seq !== searchSeq) return;
      renderResults(results, false);
      renderedQuery = query;
    }
  } catch (err) {
    if (seq !== searchSeq) return;
    console.error(err);
    resultsArea.innerHTML = `<div class="status-message">Search failed: ${escapeHtml(err)}</div>`;
    renderedQuery = "";
    setPanelOpen(true);
  }
}

input.addEventListener("input", (e) => {
  const query = e.target.value.trim();
  clearPendingSearch();

  if (query.length <= 2) {
    resultsArea.innerHTML = "";
    selectedIndex = -1;
    renderedQuery = "";
    setPanelOpen(false);
    return;
  }

  if (query.startsWith("t:")) {
    performSearch(query);
    return;
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    performSearch(query);
  }, 200);
});

resultsArea.addEventListener("mouseover", (e) => {
  const item = e.target.closest(".result-item");
  if (!item) return;
  const items = Array.from(getItems());
  const idx = items.indexOf(item);
  if (idx >= 0 && idx !== selectedIndex) {
    selectedIndex = idx;
    items.forEach((el, i) => el.classList.toggle("active", i === idx));
  }
});

resultsArea.addEventListener("click", (e) => {
  const item = e.target.closest(".result-item");
  if (item) LaunchApp(item);
});

document.querySelectorAll(".mode-hint").forEach((btn) => {
  btn.addEventListener("click", () => {
    const prefix = btn.getAttribute("data-prefix") || "";
    input.value = prefix;
    input.focus();
    clearPendingSearch();
    if (prefix.startsWith("f:")) {
      resultsArea.innerHTML = `<div class="status-message">Type a file name to search...</div>`;
      setPanelOpen(true);
    } else if (prefix.startsWith("t:")) {
      resultsArea.innerHTML = `
        <div class="terminal-block">
          <div class="terminal-output">Type a command to run...</div>
        </div>`;
      setPanelOpen(true);
    }
  });
});

input.addEventListener("keydown", async (e) => {
  const items = getItems();

  if (e.key === "ArrowDown") {
    e.preventDefault();
    if (!items.length) return;
    setSelected(selectedIndex < 0 ? 0 : selectedIndex + 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (!items.length) return;
    setSelected(selectedIndex <= 0 ? 0 : selectedIndex - 1);
  } else if (e.key === "Enter") {
    const query = input.value.trim();

    if (query.startsWith("t:")) {
      const trimmedQuery = query.slice(2).trim();
      if (!trimmedQuery) return;
      clearPendingSearch();

      if (trimmedQuery === "sudo" || trimmedQuery.startsWith("sudo ")) {
        showPasswordPrompt(trimmedQuery);
      } else {
        await runCommand(trimmedQuery);
      }
      return;
    }

    if (debounceTimer !== null || renderedQuery !== query) {
      clearPendingSearch();
      await performSearch(query);
      return;
    }

    if (!items.length) return;
    const target =
      selectedIndex >= 0 ? items[selectedIndex] : resultsArea.firstElementChild;
    LaunchApp(target);
  }
});

window.runtime.EventsOn("focus-search", () => {
  requestAnimationFrame(() => {
    if (input) {
      input.focus();
      input.select();
    }
  });
});

function LaunchApp(item) {
  if (!item) return;
  const path = item.getAttribute("data-path");
  const title = item.getAttribute("data-title");
  resetUI();
  window.go.main.App.Launch({ Title: title, Path: path });
  window.runtime.WindowHide();
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    resetUI();
    window.runtime.WindowHide();
  }
});

document.body.addEventListener("click", (e) => {
  if (!e.target.closest("#app")) {
    resetUI();
    window.runtime.WindowHide();
  }
});

window.onblur = () => {
  resetUI();
  window.runtime.WindowHide();
};

async function runCommand(trimmedQuery, password = "") {
  const seq = ++searchSeq;
  resultsArea.innerHTML = `
    <div class="terminal-block">
      <div class="terminal-prompt">$ ${escapeHtml(trimmedQuery)}</div>
      <div class="terminal-output">Running...</div>
    </div>
  `;
  setPanelOpen(true);
  try {
    const output = await window.go.main.App.RunCommand(trimmedQuery, password);
    if (seq !== searchSeq) return;
    resultsArea.innerHTML = `
      <div class="terminal-block">
        <div class="terminal-prompt">$ ${escapeHtml(trimmedQuery)}</div>
        <pre class="terminal-output">${escapeHtml(output) || "(no output)"}</pre>
      </div>
    `;
    setPanelOpen(true);
  } catch (err) {
    if (seq !== searchSeq) return;
    resultsArea.innerHTML = `<div class="terminal-output terminal-error">Error: ${escapeHtml(err)}</div>`;
    setPanelOpen(true);
  }
}

function showPasswordPrompt(command) {
  resultsArea.innerHTML = `
    <div class="terminal-block">
      <div class="terminal-prompt">$ ${escapeHtml(command)}</div>
      <div class="sudo-row">
        <span class="terminal-prompt">[sudo] password:</span>
        <input id="sudo-input" type="password" autocomplete="off" spellcheck="false" />
      </div>
    </div>
  `;
  setPanelOpen(true);

  const sudoInput = document.getElementById("sudo-input");
  sudoInput.focus();

  let submitted = false;
  sudoInput.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !submitted) {
      submitted = true;
      const password = sudoInput.value;
      sudoInput.disabled = true;
      await runCommand(command, password);
    }
  });
}
