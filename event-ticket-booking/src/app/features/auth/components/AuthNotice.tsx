import { BadgeCheck, TriangleAlert } from "lucide-react";
import type { FormNotice as FormNoticeType } from "../types/auth.types";
import styles from "../AuthScreen.module.scss";

type AuthNoticeProps = {
  notice: FormNoticeType;
};

export default function AuthNotice({ notice }: AuthNoticeProps) {
  return (
    <div
      className={`${styles.notice} ${styles[notice.kind]}`}
      role={notice.kind === "error" ? "alert" : "status"}
    >
      {notice.kind === "success" ? (
        <BadgeCheck aria-hidden="true" />
      ) : (
        <TriangleAlert aria-hidden="true" />
      )}
      <span>{notice.message}</span>
    </div>
  );
}
