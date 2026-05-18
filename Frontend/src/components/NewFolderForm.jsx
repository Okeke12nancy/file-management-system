import { useState } from "react";
import { Check, X } from "lucide-react";

export function NewFolderForm({ onCreate, onCancel, isSaving }) {
  const [name, setName] = useState("");

  function submit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      onCreate(trimmed);
    }
  }

  return (
    <form className="new-folder-form" onSubmit={submit}>
      <input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Folder name"
        disabled={isSaving}
      />
      <button className="icon-button success" type="submit" disabled={isSaving || !name.trim()} title="Create folder">
        <Check size={17} />
      </button>
      <button className="icon-button" type="button" onClick={onCancel} disabled={isSaving} title="Cancel">
        <X size={17} />
      </button>
    </form>
  );
}
