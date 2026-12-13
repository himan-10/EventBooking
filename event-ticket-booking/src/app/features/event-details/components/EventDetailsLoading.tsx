import styles from "./EventDetailsLoading.module.scss";

export default function EventDetailsLoading() {
  return (
    <div
      className={styles.loadingShell}
      aria-busy="true"
      aria-label="Loading event details"
    >
      <div className={styles.loadingHeader} />
      <div className={styles.loadingLayout}>
        <div className={styles.loadingMedia} />
        <div className={styles.loadingCard} />
      </div>
    </div>
  );
}
