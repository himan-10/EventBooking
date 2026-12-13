import type { ProviderName } from "../types/auth.types";
import styles from "../AuthScreen.module.scss";

type SocialAuthButtonsProps = {
  onProviderClick: (provider: ProviderName) => void;
};

export default function SocialAuthButtons({
  onProviderClick,
}: SocialAuthButtonsProps) {
  return (
    <>
      <div className={styles.divider}>
        <span>OR CONTINUE WITH EMAIL</span>
      </div>

      <div className={styles.socialButtons}>
        <button
          className={styles.socialButton}
          type="button"
          onClick={() => onProviderClick("Google")}
        >
          <span className={styles.googleMark} aria-hidden="true">
            G
          </span>
          Google
        </button>
        <button
          className={styles.socialButton}
          type="button"
          onClick={() => onProviderClick("GitHub")}
        >
          <span className={styles.githubMark} aria-hidden="true">
            GH
          </span>
          GitHub
        </button>
      </div>
    </>
  );
}
