import React, { useContext, useState } from "react";
import { TodosContext } from "../App";

const TodoInput: React.FC = () => {
  const [text, setText] = useState("");
  const { addTodo } = useContext<{ addTodo: (text: string) => void }>(TodosContext);

  const handleSubmit = (e: React.ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!text.trim()) return;

    addTodo(text);
    setText("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a todo..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button type="submit">Add</button>
    </form>
  );
};

export default TodoInput;