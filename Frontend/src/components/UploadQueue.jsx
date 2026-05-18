import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export function UploadQueue({ uploads }) {
  if (uploads.length === 0) return null;

  return (
    <section className="upload-queue">
      <h2>Uploads</h2>
      <div className="upload-list">
        {uploads.map((upload) => (
          <div className="upload-row" key={upload.id}>
            <div className="upload-meta">
              {upload.status === "success" && <CheckCircle2 size={18} className="success-text" />}
              {upload.status === "error" && <AlertCircle size={18} className="danger-text" />}
              {upload.status === "uploading" && <Loader2 size={18} className="spin" />}
              <span>{upload.name}</span>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${upload.status}`} style={{ width: `${upload.progress}%` }} />
            </div>
            <span className="upload-status">
              {upload.status === "error" ? upload.error : `${upload.progress}%`}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
