import { useState } from "react";
import "./App.css";

const HARDCODED_USER = { username: "admin", password: "1234" };

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      username === HARDCODED_USER.username &&
      password === HARDCODED_USER.password
    ) {
      onLogin(username);
    } else {
      setError("Kullanıcı adı veya şifre hatalı.");
    }
  };

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>🔐 Giriş Yap</h2>
        <input
          type="text"
          placeholder="Kullanıcı adı"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="login-error">{error}</p>}
        <button type="submit">Giriş</button>
        <p className="login-hint">Kullanıcı: admin &nbsp;|&nbsp; Şifre: 1234</p>
      </form>
    </div>
  );
}

function TodoApp({ username, onLogout }) {
  const [todos, setTodos] = useState([
    { id: 1, text: "Alışveriş yap", done: false, assignee: "admin" },
    { id: 2, text: "Ödevi bitir", done: false, assignee: "" },
  ]);
  const [input, setInput] = useState("");
  const [assignee, setAssignee] = useState("");

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      ...prev,
      { id: Date.now(), text: trimmed, done: false, assignee: assignee.trim() },
    ]);
    setInput("");
    setAssignee("");
  };

  const toggleTodo = (id) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  const deleteTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  return (
    <div className="todo-wrapper">
      <div className="todo-header">
        <h1>📝 Yapılacaklar</h1>
        <button onClick={onLogout}>Çıkış ({username})</button>
      </div>

      <div className="todo-input-area">
        <div className="todo-input-row">
          <input
            type="text"
            placeholder="Yeni görev ekle..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <input
            type="text"
            className="assignee-input"
            placeholder="Atanacak kişi (opsiyonel)"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <button onClick={addTodo}>Ekle</button>
        </div>
      </div>

      <div className="todo-list">
        {todos.length === 0 && (
          <p className="empty-msg">Henüz görev yok. Yeni bir şeyler ekle!</p>
        )}
        {todos.map((todo) => (
          <div className="todo-item" key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => toggleTodo(todo.id)}
            />
            <span className={todo.done ? "done" : ""}>{todo.text}</span>
            {todo.assignee && (
              <span className="assignee-badge">👤 {todo.assignee}</span>
            )}
            <button
              className="delete-btn"
              onClick={() => deleteTodo(todo.id)}
              title="Sil"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  return user ? (
    <TodoApp username={user} onLogout={() => setUser(null)} />
  ) : (
    <Login onLogin={setUser} />
  );
}
