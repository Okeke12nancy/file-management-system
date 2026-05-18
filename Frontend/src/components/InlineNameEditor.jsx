import { useEffect, useRef, useState } from "react";

export function InlineNameEditor({ name, isEditing, onStart, onCancel, onSave }) {
  const [value, setValue] = useState(name);
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(name);
  }, [name]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function save() {
    const trimmed = value.trim();
    if (!trimmed || trimmed === name) {
      onCancel();
      return;
    }
    onSave(trimmed);
  }

  if (!isEditing) {
    return (
      <button className="name-button" type="button" onDoubleClick={onStart} title="Double-click to rename">
        {name}
      </button>
    );
  }

  return (
    <input
      ref={inputRef}
      className="inline-input"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") save();
        if (event.key === "Escape") onCancel();
      }}
    />
  );
}
