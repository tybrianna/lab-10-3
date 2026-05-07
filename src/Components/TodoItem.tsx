import React, { useContext, useState } from "react";
// import { TodoContext } from "../App";

type Todo = {
  id: string | number;
  text: string;
  completed: boolean;
};

type TodoContextType = {
  toggleTodo: (id: string | number) => void;
  deleteTodo: (id: string | number) => void;
  editTodo: (id: string | number, text: string) => void;
};

type Props = {
  todo: Todo;
};

const TodoItem: React.FC<Props> = ({ todo }) => {
  const { toggleTodo, deleteTodo, editTodo } = useContext(TodoContext) as TodoContextType;

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(todo.text);

  const handleSave = () => {
    if (!editedText.trim()) return;

    editTodo(todo.id, editedText);
    setIsEditing(false);
  };

  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
      />

      {isEditing ? (
        <input
          className="edit-input"
          value={editedText}
          onChange={(e) => setEditedText(e.target.value)}
        />
      ) : (
        <span>{todo.text}</span>
      )}

      <div className="actions">
        {isEditing ? (
          <button onClick={handleSave}>Save</button>
        ) : (
          <button onClick={() => setIsEditing(true)}>Edit</button>
        )}

        <button onClick={() => deleteTodo(todo.id)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TodoItem;