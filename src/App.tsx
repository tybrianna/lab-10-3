import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import "./styles.css";

export type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

type FilterType = "all" | "active" | "completed";
type ThemeType = "light" | "dark";

type TodoContextType = {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
  editTodo: (id: number, newText: string) => void;
  clearCompleted: () => void;
};

const TodoContext = createContext<TodoContextType | undefined>(
  undefined
);

const TodoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const storedTodos = localStorage.getItem("todos");

    return storedTodos ? JSON.parse(storedTodos) : [];
  });

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: Date.now(),
      text,
      completed: false,
    };

    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) =>
      prev.filter((todo) => todo.id !== id)
    );
  };

  const editTodo = (id: number, newText: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? { ...todo, text: newText }
          : todo
      )
    );
  };

  const clearCompleted = () => {
    setTodos((prev) =>
      prev.filter((todo) => !todo.completed)
    );
  };

  const value = useMemo(
    () => ({
      todos,
      addTodo,
      toggleTodo,
      deleteTodo,
      editTodo,
      clearCompleted,
    }),
    [todos]
  );

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  );
};

export const useTodos = () => {
  const context = useContext(TodoContext);

  if (!context) {
    throw new Error(
      "useTodos must be used inside TodoProvider"
    );
  }

  return context;
};

type FilterContextType = {
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
};

const FilterContext = createContext<
  FilterContextType | undefined
>(undefined);

const FilterProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [filter, setFilter] =
    useState<FilterType>("all");

  return (
    <FilterContext.Provider
      value={{ filter, setFilter }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = () => {
  const context = useContext(FilterContext);

  if (!context) {
    throw new Error(
      "useFilter must be used inside FilterProvider"
    );
  }

  return context;
};

type ThemeContextType = {
  theme: ThemeType;
  toggleTheme: () => void;
};

const ThemeContext = createContext<
  ThemeContextType | undefined
>(undefined);

const ThemeProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeType>(() => {
    const storedTheme =
      localStorage.getItem("theme") as ThemeType;

    return storedTheme || "light";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) =>
      prev === "light" ? "dark" : "light"
    );
  };

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
};

const FilterButtons: React.FC = () => {
  const { filter, setFilter } = useFilter();

  return (
    <div className="filters">
      <button
        className={
          filter === "all" ? "active-filter" : ""
        }
        onClick={() => setFilter("all")}
      >
        All
      </button>

      <button
        className={
          filter === "active"
            ? "active-filter"
            : ""
        }
        onClick={() => setFilter("active")}
      >
        Active
      </button>

      <button
        className={
          filter === "completed"
            ? "active-filter"
            : ""
        }
        onClick={() => setFilter("completed")}
      >
        Completed
      </button>
    </div>
  );
};

const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className="theme-toggle"
      onClick={toggleTheme}
    >
      Switch to{" "}
      {theme === "light" ? "Dark" : "Light"} Mode
    </button>
  );
};

const TodoFooter: React.FC = () => {
  const { clearCompleted, todos } = useTodos();

  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  return (
    <div className="footer">
      <p>{completedCount} completed</p>

      <button onClick={clearCompleted}>
        Clear Completed
      </button>
    </div>
  );
};

const TodoInput: React.FC = () => {
  const { addTodo } = useTodos();
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    addTodo(trimmed);
    setText("");
  };

  return (
    <form className="todo-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a new todo"
      />
      <button type="submit">Add</button>
    </form>
  );
};

const TodoItems: React.FC = () => {
  const { todos, toggleTodo, deleteTodo, editTodo } = useTodos();
  const { filter } = useFilter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      if (filter === "active") return !todo.completed;
      if (filter === "completed") return todo.completed;
      return true;
    });
  }, [todos, filter]);

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = (id: number) => {
    const trimmed = editText.trim();
    if (!trimmed) {
      deleteTodo(id);
    } else {
      editTodo(id, trimmed);
    }
    setEditingId(null);
  };

  if (filteredTodos.length === 0) {
    return <p className="empty-state">No todos available.</p>;
  }

  return (
    <ul className="todo-list">
      {filteredTodos.map((todo) => (
        <li
          key={todo.id}
          className={todo.completed ? "completed" : ""}
        >
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => toggleTodo(todo.id)}
          />

          {editingId === todo.id ? (
            <>
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
              <button onClick={() => saveEdit(todo.id)}>
                Save
              </button>
              <button onClick={() => setEditingId(null)}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <span>{todo.text}</span>
              <button onClick={() => startEdit(todo)}>
                Edit
              </button>
              <button onClick={() => deleteTodo(todo.id)}>
                Delete
              </button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
};

const AppContent = () => {
  const { theme } = useTheme();

  return (
    <div className={`app ${theme}`}>
      <div className="container">
        <h1>Todo App</h1>

        <ThemeToggleButton />

        <TodoInput />

        <FilterButtons />

        <TodoItems />

        <TodoFooter />
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <TodoProvider>
        <FilterProvider>
          <AppContent />
        </FilterProvider>
      </TodoProvider>
    </ThemeProvider>
  );
};

export default App;