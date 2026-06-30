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
  const [filterStatus, setFilterStatus] = useState("all");

  const regularUsers = USERS.filter((u) => u.role === "user");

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

  /* Filtreleme: Admin tüm todoları, kullanıcı sadece kendine atanmışları görür */
  const visibleTodos = todos.filter((t) => {
    if (!isAdmin && t.assignee !== user.username) return false;
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    return true;
  });

  const todoCounts = {
    all: isAdmin ? todos.length : todos.filter((t) => t.assignee === user.username).length,
    todo: todos.filter((t) => (isAdmin || t.assignee === user.username) && t.status === "todo").length,
    "in-progress": todos.filter((t) => (isAdmin || t.assignee === user.username) && t.status === "in-progress").length,
    done: todos.filter((t) => (isAdmin || t.assignee === user.username) && t.status === "done").length,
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

      {/* Filtre Tabları */}
      <div className="filter-tabs">
        {[
          { key: "all", label: "Tümü" },
          { key: "todo", label: "Yapılacak" },
          { key: "in-progress", label: "Devam Ediyor" },
          { key: "done", label: "Tamamlandı" },
        ].map((f) => (
          <button
            key={f.key}
            className={`filter-tab ${filterStatus === f.key ? "active" : ""}`}
            onClick={() => setFilterStatus(f.key)}
          >
            {f.label}
            <span className="filter-count">{todoCounts[f.key]}</span>
          </button>
        ))}
      </div>

      {/* Todo Listesi */}
      <div className="todo-list">
        {visibleTodos.length === 0 && (
          <div className="empty-msg">
            <span className="empty-icon">📭</span>
            <p>
              {filterStatus === "all"
                ? isAdmin
                  ? "Henüz görev yok. Yeni bir şeyler ekle!"
                  : "Size atanmış görev bulunmuyor."
                : "Bu kategoride görev yok."}
            </p>
          </div>
        )}
        {visibleTodos.map((todo) => {
          const statusConfig = STATUS_CONFIG[todo.status];
          const canEdit = isAdmin || todo.assignee === user.username;

          return (
            <div
              className={`todo-item todo-item--${todo.status}`}
              key={todo.id}
              id={`todo-${todo.id}`}
            >
              <div className="todo-item-top">
                <div className="todo-item-left">
                  <span className={`status-indicator status-indicator--${todo.status}`}>
                    {statusConfig.emoji}
                  </span>
                  <span className={`todo-text ${todo.status === "done" ? "done" : ""}`}>
                    {todo.text}
                  </span>
                </div>
                <div className="todo-item-right">
                  {todo.assignee && (
                    <span className="assignee-badge">👤 {todo.assignee}</span>
                  )}
                  {isAdmin && (
                    <button
                      className="delete-btn"
                      onClick={() => deleteTodo(todo.id)}
                      title="Sil"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="todo-item-bottom">
                {/* Admin: Assignee değiştirebilir */}
                {isAdmin && (
                  <select
                    className="assignee-select-mini"
                    value={todo.assignee}
                    onChange={(e) => updateAssignee(todo.id, e.target.value)}
                  >
                    <option value="">Atanmamış</option>
                    {regularUsers.map((u) => (
                      <option key={u.username} value={u.username}>
                        {u.username}
                      </option>
                    ))}
                  </select>
                )}

                {/* Durum Değiştirme */}
                <StatusSelector
                  currentStatus={todo.status}
                  onChange={(newStatus) => updateStatus(todo.id, newStatus)}
                  disabled={!canEdit}
                />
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
