"use client";

import { Grid2X2, LayoutList, SlidersHorizontal } from "lucide-react";
import styles from "./ExplorePageHeader.module.scss";

export type ExploreViewMode = "grid" | "list";

type ExplorePageHeaderProps = {
  viewMode: ExploreViewMode;
  onViewModeChange: (mode: ExplorePageHeaderProps["viewMode"]) => void;
  onPreviewLoading: () => void;
};

export default function ExplorePageHeader({
  viewMode,
  onViewModeChange,
  onPreviewLoading,
}: ExplorePageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      <div>
        <h1>Explore Events</h1>
        <p>Discover and book experiences that inspire you.</p>
      </div>
      <div className={styles.headerControls}>
        <div className={styles.viewToggle} role="group" aria-label="Event view">
          <button
            type="button"
            className={viewMode === "grid" ? styles.toggleActive : ""}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            onClick={() => onViewModeChange("grid")}
          >
            <Grid2X2 aria-hidden="true" />
          </button>
          <button
            type="button"
            className={viewMode === "list" ? styles.toggleActive : ""}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            onClick={() => onViewModeChange("list")}
          >
            <LayoutList aria-hidden="true" />
          </button>
        </div>
        <button className={styles.loadingButton} type="button" onClick={onPreviewLoading}>
          <SlidersHorizontal aria-hidden="true" />
          Preview Loading
        </button>
      </div>
    </header>
  );
}
