/**
 * Formulaire d'envoi d'un indice (typé au TP1a, focus au TP3).
 *
 * TP5, palier 2, étape 5, puis testé au TP7 (HintForm.test.tsx).
 * Cours jour 2, §2.3.
 */
import { memo, useEffect, useRef, useState } from "react";

interface HintFormProps {
  onSubmit: (message: string) => void;
}

export const HintForm = memo(function HintForm({ onSubmit }: HintFormProps) {
  // DEBRIEF TP5 (question) : HintForm est mémoïsé. Rend-il quand on tape dans le champ ?
  // Réponse : oui. `memo` ne bloque que les rendus venus du parent, pas ceux de son propre state.
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMessage(e.target.value);
  }

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!message.trim()) return;
    onSubmit(message);
    setMessage("");
  }

  return (
    <form className="hint-form" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        value={message}
        onChange={handleChange}
        placeholder="Envoyer un indice..."
      />
      <button type="submit">Envoyer</button>
    </form>
  );
});
