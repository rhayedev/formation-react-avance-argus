import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface HintFormProps {
  onSubmit: (message: string) => void;
}

export const HintForm = memo(function HintForm({ onSubmit }: HintFormProps) {
  const { t } = useTranslation();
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
        placeholder={t("hint.placeholder")}
      />
      <button type="submit">{t("hint.send")}</button>
    </form>
  );
});
