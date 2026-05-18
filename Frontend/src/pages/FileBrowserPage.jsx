import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, uploadFileToPresignedUrl } from "../api/client";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { EmptyState } from "../components/EmptyState";
import { FileGrid } from "../components/FileGrid";
import { FileToolbar } from "../components/FileToolbar";
import { NewFolderForm } from "../components/NewFolderForm";
import { UploadDropzone } from "../components/UploadDropzone";
import { UploadQueue } from "../components/UploadQueue";
import { folderQueryKey, useFolder } from "../hooks/useFolder";
import { useBreadcrumbs } from "../hooks/useBreadcrumbs";
import { useAuth } from "../state/AuthContext";
import { getErrorMessage } from "../utils/format";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function makeUploadItem(file) {
  return {
    id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
    name: file.name,
    progress: 0,
    status: "queued",
    error: ""
  };
}

export function FileBrowserPage() {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const [viewMode, setViewMode] = useState("grid");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [toast, setToast] = useState("");

  const folderQuery = useFolder(folderId);
  const { breadcrumbs } = useBreadcrumbs(folderId);

  const contents = folderQuery.data;
  const folders = contents?.folders || [];
  const files = contents?.files || [];
  const isEmpty = folders.length === 0 && files.length === 0;

  const currentFolderName = useMemo(() => contents?.folder?.name || "Home", [contents]);

  const createFolderMutation = useMutation({
    mutationFn: (name) => api.createFolder({ name, parentId: folderId }),
    onSuccess: () => {
      setIsCreatingFolder(false);
      queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) });
    }
  });

  const renameFolderMutation = useMutation({
    mutationFn: ({ id, name }) => api.renameFolder(id, { name }),
    onSuccess: () => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ["folder"] });
    }
  });

  const renameFileMutation = useMutation({
    mutationFn: ({ id, name }) => api.renameFile(id, { name }),
    onSuccess: () => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) });
    }
  });

  const deleteFolderMutation = useMutation({
    mutationFn: api.deleteFolder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) })
  });

  const deleteFileMutation = useMutation({
    mutationFn: api.deleteFile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) })
  });

  const shareFileMutation = useMutation({
    mutationFn: api.shareFile,
    onSuccess: async (data) => {
      await navigator.clipboard.writeText(data.shareUrl);
      setToast("Share link copied to clipboard");
      queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) });
    },
    onError: (error) => setToast(getErrorMessage(error))
  });

  function updateUpload(id, changes) {
    setUploads((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  async function uploadOneFile(file, uploadItem) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      updateUpload(uploadItem.id, {
        status: "error",
        progress: 0,
        error: "File is larger than 10MB"
      });
      return;
    }

    try {
      updateUpload(uploadItem.id, { status: "uploading", progress: 5 });

      const init = await api.initUpload({
        filename: file.name,
        fileSize: file.size,
        mimeType: file.type || "application/octet-stream",
        folderId
      });

      await uploadFileToPresignedUrl({
        file,
        uploadUrl: init.uploadUrl,
        headers: init.headers,
        onProgress: (progress) => updateUpload(uploadItem.id, { progress })
      });

      await api.completeUpload(init.uploadId);

      updateUpload(uploadItem.id, { status: "success", progress: 100 });
      queryClient.invalidateQueries({ queryKey: folderQueryKey(folderId) });
    } catch (error) {
      updateUpload(uploadItem.id, {
        status: "error",
        error: getErrorMessage(error)
      });
    }
  }

  function handleFilesSelected(selectedFiles) {
    const uploadItems = selectedFiles.map(makeUploadItem);
    setUploads((current) => [...uploadItems, ...current]);

    selectedFiles.forEach((file, index) => {
      uploadOneFile(file, uploadItems[index]);
    });
  }

  async function downloadFile(file) {
    try {
      const result = await api.getFileDownloadUrl(file.id);
      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      setToast(getErrorMessage(error));
    }
  }

  function deleteFolder(folder) {
    const confirmed = window.confirm(`Delete folder "${folder.name}" and everything inside it?`);
    if (confirmed) {
      deleteFolderMutation.mutate(folder.id);
    }
  }

  function deleteFile(file) {
    const confirmed = window.confirm(`Delete file "${file.name}"?`);
    if (confirmed) {
      deleteFileMutation.mutate(file.id);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <main className="app-shell">
      <FileToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onNewFolder={() => setIsCreatingFolder(true)}
        onRefresh={() => folderQuery.refetch()}
        onLogout={handleLogout}
        userEmail={user?.email}
        isRefreshing={folderQuery.isFetching}
      />

      <section className="browser-layout">
        <div className="browser-top">
          <Breadcrumbs items={breadcrumbs} />
          <h2>{currentFolderName}</h2>
        </div>

        <UploadDropzone onFilesSelected={handleFilesSelected} />
        <UploadQueue uploads={uploads} />

        {toast && (
          <button className="toast" type="button" onClick={() => setToast("")}>
            {toast}
          </button>
        )}

        {isCreatingFolder && (
          <NewFolderForm
            isSaving={createFolderMutation.isPending}
            onCreate={(name) => createFolderMutation.mutate(name)}
            onCancel={() => setIsCreatingFolder(false)}
          />
        )}

        {createFolderMutation.isError && (
          <p className="error-text">{getErrorMessage(createFolderMutation.error)}</p>
        )}

        {folderQuery.isLoading && <p className="muted">Loading folder...</p>}

        {folderQuery.isError && (
          <EmptyState
            title="Folder could not be loaded"
            message={getErrorMessage(folderQuery.error)}
            action={
              <button className="secondary-button" type="button" onClick={() => navigate("/app")}>
                Go home
              </button>
            }
          />
        )}

        {!folderQuery.isLoading && !folderQuery.isError && isEmpty && (
          <EmptyState
            title="This folder is empty"
            message="Upload files or create a folder to start organizing this space."
            action={
              <button className="secondary-button" type="button" onClick={() => setIsCreatingFolder(true)}>
                New Folder
              </button>
            }
          />
        )}

        {!folderQuery.isLoading && !folderQuery.isError && !isEmpty && (
          <FileGrid
            folders={folders}
            files={files}
            viewMode={viewMode}
            editingItem={editingItem}
            onStartEdit={(type, id) => setEditingItem({ type, id })}
            onCancelEdit={() => setEditingItem(null)}
            onRenameFolder={(id, name) => renameFolderMutation.mutate({ id, name })}
            onRenameFile={(id, name) => renameFileMutation.mutate({ id, name })}
            onOpenFolder={(id) => navigate(`/app/folders/${id}`)}
            onDownloadFile={downloadFile}
            onDeleteFolder={deleteFolder}
            onDeleteFile={deleteFile}
            onShareFile={(file) => shareFileMutation.mutate(file.id)}
          />
        )}
      </section>
    </main>
  );
}
