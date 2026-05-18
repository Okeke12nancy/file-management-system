import { useEffect, useState } from "react";
import { api } from "../api/client";

export function useBreadcrumbs(folderId) {
  const [breadcrumbs, setBreadcrumbs] = useState([{ id: null, name: "Home" }]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBreadcrumbs() {
      if (!folderId) {
        setBreadcrumbs([{ id: null, name: "Home" }]);
        return;
      }

      setIsLoading(true);

      try {
        const chain = [];
        let currentId = folderId;

        while (currentId) {
          const response = await api.getFolder(currentId);
          if (!response.folder) break;
          chain.unshift({
            id: response.folder.id,
            name: response.folder.name
          });
          currentId = response.folder.parentId;
        }

        if (!cancelled) {
          setBreadcrumbs([{ id: null, name: "Home" }, ...chain]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadBreadcrumbs();

    return () => {
      cancelled = true;
    };
  }, [folderId]);

  return { breadcrumbs, isLoading };
}
