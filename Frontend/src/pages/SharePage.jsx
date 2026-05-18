import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Download, Link2 } from "lucide-react";
import { api } from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { formatBytes, getErrorMessage } from "../utils/format";

export function SharePage() {
  const { token } = useParams();

  const shareQuery = useQuery({
    queryKey: ["share", token],
    queryFn: () => api.getShare(token)
  });

  return (
    <main className="share-page">
      <section className="share-panel">
        <div className="share-icon">
          <Link2 size={28} />
        </div>

        {shareQuery.isLoading && <p className="muted">Checking share link...</p>}

        {shareQuery.isError && (
          <EmptyState
            title="Share link unavailable"
            message={getErrorMessage(shareQuery.error)}
            action={null}
          />
        )}

        {shareQuery.data && (
          <>
            <p className="eyebrow">Shared file</p>
            <h1>{shareQuery.data.file.name}</h1>
            <p className="muted">{formatBytes(shareQuery.data.file.size)}</p>
            <a className="primary-button" href={shareQuery.data.downloadUrl}>
              <Download size={18} />
              Download
            </a>
          </>
        )}
      </section>
    </main>
  );
}
