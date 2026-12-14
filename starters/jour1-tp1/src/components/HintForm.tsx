import { useState } from "react";

// Typage volontairement absent : à corriger dans le TP1a.
export function HintForm({ onSubmit }) {
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setMessage(e.target.value);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) return;
    onSubmit(message);
    setMessage("");
  }

  return (
    <form className="hint-form" onSubmit={handleSubmit}>
      <input value={message} onChange={handleChange} placeholder="Envoyer un indice..." />
      <button type="submit">Envoyer</button>
    </form>
  );
}
