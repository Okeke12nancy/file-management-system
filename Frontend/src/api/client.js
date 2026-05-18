const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function getStoredToken() {
  return localStorage.getItem("file_manager_token");
}

export function saveToken(token) {
  localStorage.setItem("file_manager_token", token);
}

export function clearToken() {
  localStorage.removeItem("file_manager_token");
}

async function parseResponse(response) {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.error?.message || "Something went wrong";
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.error?.code;
    error.details = data?.error?.details;
    throw error;
  }

  return data;
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  return parseResponse(response);
}

export const api = {
  login: (body) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  register: (body) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getFolder: (folderId) =>
    apiRequest(folderId ? `/folders/${folderId}` : "/folders"),

  createFolder: (body) =>
    apiRequest("/folders", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  renameFolder: (folderId, body) =>
    apiRequest(`/folders/${folderId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteFolder: (folderId) =>
    apiRequest(`/folders/${folderId}`, {
      method: "DELETE",
    }),

  renameFile: (fileId, body) =>
    apiRequest(`/files/${fileId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteFile: (fileId) =>
    apiRequest(`/files/${fileId}`, {
      method: "DELETE",
    }),

  getFileDownloadUrl: (fileId) => apiRequest(`/files/${fileId}/download`),

  initUpload: (body) =>
    apiRequest("/uploads/init", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  completeUpload: (uploadId) =>
    apiRequest(`/uploads/${uploadId}/complete`, {
      method: "POST",
    }),

  shareFile: (fileId) =>
    apiRequest(`/files/${fileId}/share`, {
      method: "POST",
    }),

  getShare: (token) => apiRequest(`/share/${token}`),
};

export function uploadFileToPresignedUrl({
  file,
  uploadUrl,
  headers,
  onProgress,
}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("PUT", uploadUrl);

    Object.entries(headers || {}).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const progress = Math.round((event.loaded / event.total) * 100);
      onProgress(progress);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error("Upload failed while sending the file to storage"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading the file"));
    };

    xhr.send(file);
  });
}
