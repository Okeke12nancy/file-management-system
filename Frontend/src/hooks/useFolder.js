import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export function folderQueryKey(folderId) {
  return ["folder", folderId || "root"];
}

export function useFolder(folderId) {
  return useQuery({
    queryKey: folderQueryKey(folderId),
    queryFn: () => api.getFolder(folderId)
  });
}
