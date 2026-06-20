const STORAGE_KEY = "notepad-app-notes";
const AUTOSAVE_DELAY = 400;

const headerList = document.getElementById("header-list");
const headerEditor = document.getElementById("header-editor");
const listView = document.getElementById("list-view");
const editorView = document.getElementById("editor-view");
const noteList = document.getElementById("note-list");
const emptyMessage = document.getElementById("empty-message");
const noteEditor = document.getElementById("note-editor");
const saveStatus = document.getElementById("save-status");
const backBtn = document.getElementById("back-btn");
const deleteBtn = document.getElementById("delete-btn");
const fab = document.getElementById("fab");

let notes = loadNotes();
let currentNoteId = null;
let saveTimer = null;

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function titleOf(content) {
  const firstLine = content.split("\n")[0].trim();
  return firstLine || "無題のメモ";
}

function previewOf(content) {
  const lines = content.split("\n");
  return lines.slice(1).join(" ").trim();
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function renderList() {
  noteList.innerHTML = "";
  const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

  sorted.forEach((note) => {
    const li = document.createElement("li");

    const title = document.createElement("div");
    title.className = "note-title";
    title.textContent = titleOf(note.content);

    const preview = document.createElement("div");
    preview.className = "note-preview";
    preview.textContent = previewOf(note.content);

    const date = document.createElement("div");
    date.className = "note-date";
    date.textContent = formatDate(note.updatedAt);

    li.append(title, preview, date);
    li.addEventListener("click", () => openNote(note.id));
    noteList.appendChild(li);
  });

  emptyMessage.classList.toggle("hidden", notes.length > 0);
}

function showListView() {
  currentNoteId = null;
  headerList.classList.remove("hidden");
  headerEditor.classList.add("hidden");
  listView.classList.remove("hidden");
  editorView.classList.add("hidden");
  fab.classList.remove("hidden");
  renderList();
}

function showEditorView() {
  headerList.classList.add("hidden");
  headerEditor.classList.remove("hidden");
  listView.classList.add("hidden");
  editorView.classList.remove("hidden");
  fab.classList.add("hidden");
}

function openNote(id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return;
  currentNoteId = id;
  noteEditor.value = note.content;
  saveStatus.textContent = "保存済み";
  showEditorView();
  noteEditor.focus();
}

function createNote() {
  const note = { id: Date.now(), content: "", updatedAt: Date.now() };
  notes.push(note);
  saveNotes();
  openNote(note.id);
}

function scheduleAutosave() {
  saveStatus.textContent = "保存中...";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const note = notes.find((n) => n.id === currentNoteId);
    if (!note) return;
    note.content = noteEditor.value;
    note.updatedAt = Date.now();
    saveNotes();
    saveStatus.textContent = "保存済み";
  }, AUTOSAVE_DELAY);
}

function deleteCurrentNote() {
  if (currentNoteId === null) return;
  if (!confirm("このメモを削除しますか？")) return;
  clearTimeout(saveTimer);
  notes = notes.filter((n) => n.id !== currentNoteId);
  saveNotes();
  showListView();
}

function closeEditor() {
  clearTimeout(saveTimer);
  const note = notes.find((n) => n.id === currentNoteId);
  if (note) {
    note.content = noteEditor.value;
    note.updatedAt = Date.now();
    if (!note.content.trim()) {
      notes = notes.filter((n) => n.id !== note.id);
    }
    saveNotes();
  }
  showListView();
}

fab.addEventListener("click", createNote);
backBtn.addEventListener("click", closeEditor);
deleteBtn.addEventListener("click", deleteCurrentNote);
noteEditor.addEventListener("input", scheduleAutosave);

showListView();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
