"use client";

import { notificationService } from "@/services/notificationService";
import { useUserStore } from "@/stores/userStore";

export function useValidateImage() {
  const currentUser = useUserStore((state) => state.user);

  const checkValidationImg = async (imageFile: File | null) => {
    if (!imageFile) return { valid: true };

    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await fetch(process.env.NEXT_PUBLIC_FLASK_API_URL!, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Flask API error");

      const result = await res.json();

      if (["hentai", "porn", "sexy"].includes(result.class_name)) {
        if (currentUser) {
          const message = `Hệ thống phát hiện ảnh bạn đăng có thể chứa nội dung nhạy cảm (${result.class_name}). Bài viết của bạn đã bị chặn không thể đăng.`;
          await notificationService.sendNotification(
            currentUser.id,
            message,
            "/create-post",
            "/lg.png"
          );
        }

        return { valid: false, reason: result.class_name };
      }

      return { valid: true };
    } catch (err) {
      console.error("Lỗi kiểm tra ảnh:", err);
      return { valid: false, reason: "error" };
    }
  };

  return { checkValidationImg };
}
