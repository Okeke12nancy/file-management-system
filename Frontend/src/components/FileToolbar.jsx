import { Grid2X2, List, LogOut, Plus, RefreshCw } from "lucide-react";

export function FileToolbar({
  viewMode,
  onViewModeChange,
  onNewFolder,
  onRefresh,
  onLogout,
  userEmail,
  isRefreshing
}) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Workspace</p>
        <h1>My files</h1>
      </div>

      <div className="toolbar">
        <span className="user-email">{userEmail}</span>
        <button className="icon-button" type="button" onClick={onRefresh} title="Refresh">
          <RefreshCw size={18} className={isRefreshing ? "spin" : ""} />
        </button>
        <button
          className={`icon-button ${viewMode === "grid" ? "active" : ""}`}
          type="button"
          onClick={() => onViewModeChange("grid")}
          title="Grid view"
        >
          <Grid2X2 size={18} />
        </button>
        <button
          className={`icon-button ${viewMode === "list" ? "active" : ""}`}
          type="button"
          onClick={() => onViewModeChange("list")}
          title="List view"
        >
          <List size={18} />
        </button>
        <button className="secondary-button" type="button" onClick={onNewFolder}>
          <Plus size={17} />
          New Folder
        </button>
        <button className="icon-button" type="button" onClick={onLogout} title="Sign out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
