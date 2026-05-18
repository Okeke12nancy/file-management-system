import {
  Download,
  File,
  Folder,
  MoreVertical,
  Share2,
  ShieldCheck,
  Trash2
} from "lucide-react";
import { InlineNameEditor } from "./InlineNameEditor";
import { formatBytes, formatDate } from "../utils/format";

export function FileGrid({
  folders,
  files,
  viewMode,
  editingItem,
  onStartEdit,
  onCancelEdit,
  onRenameFolder,
  onRenameFile,
  onOpenFolder,
  onDownloadFile,
  onDeleteFolder,
  onDeleteFile,
  onShareFile
}) {
  const isGrid = viewMode === "grid";

  return (
    <div className={isGrid ? "items-grid" : "items-list"}>
      {folders.map((folder) => (
        <article
          className={`item-card ${isGrid ? "" : "list-row"}`}
          key={folder.id}
          onDoubleClick={() => onOpenFolder(folder.id)}
        >
          <button className="item-main" type="button" onClick={() => onOpenFolder(folder.id)}>
            <Folder className="folder-icon" size={isGrid ? 34 : 24} />
          </button>

          <div className="item-details">
            <InlineNameEditor
              name={folder.name}
              isEditing={editingItem?.type === "folder" && editingItem.id === folder.id}
              onStart={() => onStartEdit("folder", folder.id)}
              onCancel={onCancelEdit}
              onSave={(name) => onRenameFolder(folder.id, name)}
            />
            <span className="muted small-text">Folder · {formatDate(folder.updatedAt)}</span>
          </div>

          <div className="item-actions">
            <button className="icon-button" type="button" onClick={() => onDeleteFolder(folder)} title="Delete folder">
              <Trash2 size={17} />
            </button>
            <MoreVertical size={16} className="muted-icon" />
          </div>
        </article>
      ))}

      {files.map((file) => (
        <article className={`item-card ${isGrid ? "" : "list-row"}`} key={file.id}>
          <button className="item-main" type="button" onClick={() => onDownloadFile(file)}>
            <File className="file-icon" size={isGrid ? 34 : 24} />
          </button>

          <div className="item-details">
            <div className="file-name-line">
              <InlineNameEditor
                name={file.name}
                isEditing={editingItem?.type === "file" && editingItem.id === file.id}
                onStart={() => onStartEdit("file", file.id)}
                onCancel={onCancelEdit}
                onSave={(name) => onRenameFile(file.id, name)}
              />
              {file.hasActiveShare && <ShieldCheck size={16} className="share-active" />}
            </div>
            <span className="muted small-text">
              {formatBytes(file.size)} · {formatDate(file.updatedAt)}
            </span>
          </div>

          <div className="item-actions">
            <button className="icon-button" type="button" onClick={() => onDownloadFile(file)} title="Download file">
              <Download size={17} />
            </button>
            <button className="icon-button" type="button" onClick={() => onShareFile(file)} title="Share file">
              <Share2 size={17} />
            </button>
            <button className="icon-button" type="button" onClick={() => onDeleteFile(file)} title="Delete file">
              <Trash2 size={17} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
