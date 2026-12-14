import { memo, useEffect, useRef, useState } from "react";

interface HintFormProps {
  onSubmit: (message: string) => void;
}

export const HintForm = memo(function HintForm({ onSubmit }: HintFormProps) {
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Le champ est prêt à recevoir un indice dès que le formulaire apparaît.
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
      <input ref={inputRef} value={message} onChange={handleChange} placeholder="Envoyer un indice..." />
      <button type="submit">Envoyer</button>
    </form>
  );
});
