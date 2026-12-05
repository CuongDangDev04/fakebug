"use client";

import { useState, useRef } from "react";
import { Image, Send, X } from "lucide-react";
import { postService } from "@/services/postService";
import { useUserStore } from "@/stores/userStore";
import PrivacySelect from "./PrivacySelect";
import { useValidateImage } from "@/hooks/useValidateImage";
import { toast } from "sonner";

export default function CreatePost({
  onPostSuccess,
}: {
  onPostSuccess?: () => void;
}) {
  const [content, setContent] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "friends" | "private">(
    "friends"
  );
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRejectedByAI, setIsRejectedByAI] = useState(false);
  const [appealLoading, setAppealLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUser = useUserStore((state) => state.user);
  const { checkValidationImg } = useValidateImage();

  if (!currentUser) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !imageFile) return;
    setLoading(true);
    setIsRejectedByAI(false);

    try {
      const { valid } = await checkValidationImg(imageFile);

      // ❌ Model từ chối
      if (!valid) {
        setIsRejectedByAI(true);
        setLoading(false);
        return;
      }

      await postService.createPost({
        content: content.trim(),
        userId: currentUser.id,
        file: imageFile || undefined,
        privacy: privacy,
        isAppeal: false,
      });

      resetForm();
    } catch (err) {
      console.error("Lỗi tạo bài viết:", err);
    } finally {
      setLoading(false);
    }
  };
  const handleAppeal = async () => {
    if (!imageFile) return;

    setAppealLoading(true);
    try {
      await postService.createPost({
        content: content.trim(),
        userId: currentUser.id,
        file: imageFile,
        privacy: 'private',
        isAppeal: true, 
      });

      toast.info('Kháng cáo đã được gửi, chờ admin duyệt ⏳');
      resetForm();
    } catch (err) {
      console.error("Lỗi gửi kháng cáo:", err);
    } finally {
      setAppealLoading(false);
    }
  };
  const resetForm = () => {
    setContent("");
    setPrivacy("friends");
    setImagePreview(null);
    setImageFile(null);
    setIsRejectedByAI(false);
    onPostSuccess?.();
  };

  return (
    <div className="space-y-5 bg-white p-1 dark:bg-dark-card">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 overflow-hidden rounded-full bg-gray-200 ring-2 ring-blue-50 dark:bg-gray-700 dark:ring-blue-950">
          <img
            src={currentUser.avatar_url || "/default-avatar.png"}
            alt="User Avatar"
            className="object-cover w-full h-full"
          />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Đang đăng bài với tư cách</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {currentUser.first_name} {currentUser.last_name}
          </p>
        </div>
      </div>

      {/* Textarea */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
        placeholder="Bạn đang nghĩ gì thế?"
        aria-label="Nội dung bài viết"
        className="max-h-64 min-h-32 w-full resize-y rounded-2xl border border-gray-200 bg-gray-50 p-4 text-[15px] leading-6 text-gray-900 outline-none placeholder:text-gray-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-100/70 dark:border-dark-border dark:bg-dark-bg dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:ring-blue-950/50"
      />

      <PrivacySelect value={privacy} onChange={setPrivacy} />

      {/* Image Preview */}
      {imagePreview && (
        <div className="relative">
          <img
            src={imagePreview}
            alt="Preview"
            className="max-h-96 w-full rounded-2xl border border-gray-200 object-contain dark:border-dark-border"
          />
          <button
            onClick={() => {
              setImagePreview(null);
              setImageFile(null);
            }}
            aria-label="Xóa ảnh đính kèm"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white shadow-lg transition hover:bg-black/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {isRejectedByAI && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm text-yellow-800">
          <p className="mb-2">⚠️ Ảnh của bạn bị hệ thống tự động từ chối.</p>
          <button
            onClick={handleAppeal}
            disabled={appealLoading}
            className="ui-btn ui-btn-secondary"
          >
            {appealLoading ? "Đang gửi kháng cáo..." : "Gửi kháng cáo"}
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-4 dark:border-dark-border">
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            aria-label="Thêm ảnh vào bài viết"
            className="ui-btn ui-btn-media"
          >
            <Image className="w-5 h-5" />
            Ảnh
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || (!content.trim() && !imageFile)}
          aria-busy={loading}
          className="ui-btn ui-btn-primary min-w-28 disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-dark-hover dark:disabled:text-gray-500"
        >
          {loading ? "Đang đăng..." : "Đăng"}
        </button>
      </div>
    </div>
  );
}
