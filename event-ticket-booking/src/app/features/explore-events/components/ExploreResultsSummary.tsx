import { RotateCcw } from "lucide-react";
import styles from "./ExploreResultsSummary.module.scss";

type Props = {
  count: number;
  onReset: () => void;
};

export default function ExploreResultsSummary({ count, onReset }: Props) {
  return (
    <div className={styles.resultsRow}>
      <p>Showing {count} {count === 1 ? "event" : "events"}</p>
      <button type="button" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        Reset Filters
      </button>
    </div>
  );
}
