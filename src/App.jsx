import { useState } from "react";
import "./App.css";

/* ── Kullanıcı Veritabanı ── */
const USERS = [
  { username: "admin", password: "1234", role: "admin" },
  { username: "ali", password: "1234", role: "user" },
  { username: "ayse", password: "1234", role: "user" },
  { username: "mehmet", password: "1234", role: "user" },
];

const STATUS_CONFIG = {
  todo: { label: "Yapılacak", emoji: "🔵", next: "in-progress" },
  "in-progress": { label: "Devam Ediyor", emoji: "🟡", next: "done" },
  done: { label: "Tamamlandı", emoji: "✅", next: "todo" },
};

const STATUS_ORDER = ["todo", "in-progress", "done"];

/* ── Login Ekranı ── */
function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = USERS.find(
      (u) => u.username === username && u.password === password
    );
    if (found) {
      onLogin({ username: found.username, role: found.role });
    } else {
      setError("Kullanıcı adı veya şifre hatalı.");
    }
  };

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-icon">🔐</div>
        <h2>Giriş Yap</h2>
        <input
          id="login-username"
          type="text"
          placeholder="Kullanıcı adı"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
        <input
          id="login-password"
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="login-error">{error}</p>}
        <button id="login-submit" type="submit">
          Giriş
        </button>
        <div className="login-hints">
          <p className="login-hint-title">Hesaplar:</p>
          {USERS.map((u) => (
            <p key={u.username} className="login-hint">
              <span className={`role-dot role-dot--${u.role}`}></span>
              <strong>{u.username}</strong> / {u.password}
              <span className="login-hint-role">
                {u.role === "admin" ? "Admin" : "Kullanıcı"}
              </span>
            </p>
          ))}
        </div>
      </form>
    </div>
  );
}

/* ── Durum Seçici ── */
function StatusSelector({ currentStatus, onChange, disabled }) {
  return (
    <div className="status-selector">
      {STATUS_ORDER.map((status) => {
        const config = STATUS_CONFIG[status];
        const isActive = currentStatus === status;
        return (
          <button
            key={status}
            className={`status-btn status-btn--${status} ${isActive ? "active" : ""}`}
            onClick={() => onChange(status)}
            disabled={disabled || isActive}
            title={config.label}
          >
            <span className="status-btn-emoji">{config.emoji}</span>
            <span className="status-btn-label">{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Todo Kartı ── */
function TodoCard({ todo, isAdmin, user, regularUsers, onUpdateStatus, onDelete, onUpdateAssignee }) {
  const statusConfig = STATUS_CONFIG[todo.status];
  const canEdit = isAdmin || todo.assignee === user.username;
  const statusIdx = STATUS_ORDER.indexOf(todo.status);

  return (
    <div className={`kanban-card kanban-card--${todo.status}`} id={`todo-${todo.id}`}>
      <div className="kanban-card-header">
        <span className={`todo-text ${todo.status === "done" ? "done" : ""}`}>
          {todo.text}
        </span>
        {isAdmin && (
          <button
            className="delete-btn"
            onClick={() => onDelete(todo.id)}
            title="Sil"
          >
            ✕
          </button>
        )}
      </div>

      <div className="kanban-card-meta">
        {todo.assignee && (
          <span className="assignee-badge">👤 {todo.assignee}</span>
        )}
        {isAdmin && (
          <select
            className="assignee-select-mini"
            value={todo.assignee}
            onChange={(e) => onUpdateAssignee(todo.id, e.target.value)}
          >
            <option value="">Atanmamış</option>
            {regularUsers.map((u) => (
              <option key={u.username} value={u.username}>
                {u.username}
              </option>
            ))}
          </select>
        )}
      </div>

      {canEdit && (
        <div className="kanban-card-actions">
          {statusIdx > 0 && (
            <button
              className={`move-btn move-btn--left move-btn--${STATUS_ORDER[statusIdx - 1]}`}
              onClick={() => onUpdateStatus(todo.id, STATUS_ORDER[statusIdx - 1])}
              title={`← ${STATUS_CONFIG[STATUS_ORDER[statusIdx - 1]].label}`}
            >
              ← {STATUS_CONFIG[STATUS_ORDER[statusIdx - 1]].label}
            </button>
          )}
          {statusIdx < STATUS_ORDER.length - 1 && (
            <button
              className={`move-btn move-btn--right move-btn--${STATUS_ORDER[statusIdx + 1]}`}
              onClick={() => onUpdateStatus(todo.id, STATUS_ORDER[statusIdx + 1])}
              title={`${STATUS_CONFIG[STATUS_ORDER[statusIdx + 1]].label} →`}
            >
              {STATUS_CONFIG[STATUS_ORDER[statusIdx + 1]].label} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Todo Uygulaması ── */
function TodoApp({ user, onLogout }) {
  const isAdmin = user.role === "admin";

  const [todos, setTodos] = useState([
    { id: 1, text: "Alışveriş yap", status: "todo", assignee: "ali" },
    { id: 2, text: "Ödevi bitir", status: "in-progress", assignee: "ayse" },
    { id: 3, text: "Raporu hazırla", status: "todo", assignee: "mehmet" },
    { id: 4, text: "Toplantıya katıl", status: "done", assignee: "ali" },
  ]);
  const [input, setInput] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState("");

  const regularUsers = USERS.filter((u) => u.role === "user");

  /* Kullanıcıya göre filtrelenmiş todolar */
  const myTodos = todos.filter(
    (t) => isAdmin || t.assignee === user.username
  );

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: trimmed,
        status: "todo",
        assignee: selectedAssignee,
      },
    ]);
    setInput("");
    setSelectedAssignee("");
  };

  const updateStatus = (id, newStatus) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const deleteTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const updateAssignee = (id, newAssignee) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, assignee: newAssignee } : t))
    );
  };

  return (
    <div className="todo-wrapper">
      {/* Header */}
      <div className="todo-header">
        <div className="todo-header-left">
          <h1>📝 Yapılacaklar</h1>
        </div>
        <div className="todo-header-right">
          <div className="user-info">
            <span className={`role-badge role-badge--${user.role}`}>
              {user.role === "admin" ? "👑 Admin" : "👤 Kullanıcı"}
            </span>
            <span className="user-name">{user.username}</span>
          </div>
          <button id="logout-btn" className="logout-btn" onClick={onLogout}>
            Çıkış
          </button>
        </div>
      </div>

      {/* Admin: Yeni Todo Ekleme */}
      {isAdmin && (
        <div className="todo-input-area">
          <div className="todo-input-row">
            <input
              id="todo-input"
              type="text"
              placeholder="Yeni görev ekle..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
            />
            <select
              id="assignee-select"
              className="assignee-select"
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
            >
              <option value="">Kişi seç...</option>
              {regularUsers.map((u) => (
                <option key={u.username} value={u.username}>
                  {u.username}
                </option>
              ))}
            </select>
            <button id="add-todo-btn" onClick={addTodo}>
              Ekle
            </button>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <div className="kanban-board">
        {STATUS_ORDER.map((status) => {
          const config = STATUS_CONFIG[status];
          const columnTodos = myTodos.filter((t) => t.status === status);

          return (
            <div className={`kanban-column kanban-column--${status}`} key={status}>
              <div className={`kanban-column-header kanban-column-header--${status}`}>
                <span className="kanban-column-emoji">{config.emoji}</span>
                <span className="kanban-column-title">{config.label}</span>
                <span className="kanban-column-count">{columnTodos.length}</span>
              </div>
              <div className="kanban-column-body">
                {columnTodos.length === 0 && (
                  <div className="kanban-empty">Görev yok</div>
                )}
                {columnTodos.map((todo) => (
                  <TodoCard
                    key={todo.id}
                    todo={todo}
                    isAdmin={isAdmin}
                    user={user}
                    regularUsers={regularUsers}
                    onUpdateStatus={updateStatus}
                    onDelete={deleteTodo}
                    onUpdateAssignee={updateAssignee}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  return user ? (
    <TodoApp user={user} onLogout={() => setUser(null)} />
  ) : (
    <Login onLogin={setUser} />
  );
}
