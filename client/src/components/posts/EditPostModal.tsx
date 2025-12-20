"use client";

import { useState, useEffect } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { postService } from "@/services/postService";
import { useUserStore } from "@/stores/userStore";
import type { EditPostModalProps } from "@/types/post";
import Modal from "./ModalCreat";
import PrivacySelect from "./PrivacySelect";
import { toast } from "sonner";
import { useValidateImage } from "@/hooks/useValidateImage"; 

export default function EditPostModal({
  post,
  originalPost,
  isOpen,
  onClose,
  onPostUpdated,
}: EditPostModalProps) {
  const { user } = useUserStore();
  const userId = user?.id;
  const { checkValidationImg } = useValidateImage();

  const [content, setContent] = useState(post.content);
  const [privacy, setPrivacy] = useState<"public" | "friends" | "private">(
    post.privacy || "friends"
  );
  const [imagePreview, setImagePreview] = useState<string | null>(
    post.media_url || null
  );
  const [file, setFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRejectedByAI, setIsRejectedByAI] = useState(false);
  const [appealLoading, setAppealLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImagePreview(URL.createObjectURL(selectedFile));
      setRemoveImage(false);
      setIsRejectedByAI(false); // reset trạng thái AI khi đổi ảnh
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setFile(null);
    setRemoveImage(true);
    setIsRejectedByAI(false);
  };

  const handleUpdatePost = async () => {
    if (!userId) return;
    setLoading(true);

    try {
      // kiểm tra ảnh nếu có file mới
      const { valid } = await checkValidationImg(file);
      if (!valid) {
        setIsRejectedByAI(true);
        setLoading(false);
        return;
      }

      // Cập nhật bài viết bình thường
      const res = await postService.updatePost(post.id, {
        content,
        userId,
        file: file || undefined,
        removeImage,
        privacy,
        isAppeal: false, // không phải kháng cáo
      });

      onPostUpdated(res.data);
      onClose();
      toast.success("Cập nhật bài viết thành công!");
    } catch (error) {
      console.error("Cập nhật bài viết thất bại:", error);
      toast.error("Cập nhật bài viết thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleAppeal = async () => {
    if (!file && !imagePreview) return;
    if (!userId) return;

    setAppealLoading(true);
    try {
      await postService.updatePost(post.id, {
        content,
        userId,
        file: file || undefined,
        removeImage,
        privacy: 'private', // kháng cáo luôn private
        isAppeal: true,
      });

      toast.info("Kháng cáo đã được gửi, chờ admin duyệt ⏳");
      onClose();
    } catch (error) {
      console.error("Gửi kháng cáo thất bại:", error);
      toast.error("Gửi kháng cáo thất bại.");
    } finally {
      setAppealLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setContent(post.content);
      setPrivacy(post.privacy || "friends");
      setImagePreview(post.media_url || null);
      setFile(null);
      setRemoveImage(false);
      setIsRejectedByAI(false);
    }
  }, [isOpen, post]);

  if (!userId) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700">
          <img
            src={user?.avatar_url || "/default-avatar.png"}
            alt="Avatar"
            className="object-cover w-full h-full"
          />
        </div>
        <p className="font-semibold text-gray-800 dark:text-white">
          {user?.first_name} {user?.last_name}
        </p>
      </div>

      {/* Textarea */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        placeholder={`${user?.first_name} ơi, bạn đang nghĩ gì thế?`}
        className="w-full bg-gray-100 dark:bg-dark-bg dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 rounded-xl px-3 py-2 mb-4 resize-none"
      />

      <PrivacySelect value={privacy} onChange={setPrivacy} />

      {/* Bài viết gốc */}
      {originalPost && (
        <div className="mb-4 p-3 border rounded-lg bg-gray-50 dark:bg-dark-bg text-sm text-gray-800 dark:text-gray-300">
          <div className="flex items-center gap-2 mb-2">
            <img
              src={originalPost.user.avatar_url || "/default-avatar.png"}
              alt="Avatar"
              className="w-6 h-6 rounded-full object-cover"
            />
            <p className="font-medium">
              {originalPost.user.first_name} {originalPost.user.last_name}
            </p>
          </div>
          <p className="whitespace-pre-line">{originalPost.content}</p>
          {originalPost.media_url && (
            <img
              src={originalPost.media_url}
              alt="Ảnh bài gốc"
              className="w-[70%] m-auto rounded-sm"
            />
          )}
        </div>
      )}

      {/* Ảnh preview */}
      {imagePreview && (
        <div className="mb-2 mt-2 relative">
          <img
            src={imagePreview}
            alt="Ảnh bài viết"
            className="w-[70%] m-auto rounded-sm"
          />
          <button
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full"
            title="Xóa ảnh"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* AI từ chối */}
      {isRejectedByAI && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm text-yellow-800 mb-3">
          <p className="mb-2">⚠️ Ảnh của bạn bị hệ thống tự động từ chối.</p>
          <button
            onClick={handleAppeal}
            disabled={appealLoading}
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-full text-sm font-semibold disabled:opacity-50"
          >
            {appealLoading ? "Đang gửi kháng cáo..." : "Gửi kháng cáo"}
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
        <label className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium cursor-pointer">
          <ImageIcon className="w-5 h-5" />
          Ảnh
          <input type="file" accept="image/*" onChange={handleImageChange} hidden />
        </label>

        <button
          onClick={handleUpdatePost}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium px-4 py-1.5 rounded-xl transition disabled:opacity-50"
        >
          {loading ? "Đang lưu..." : "Cập nhật"}
        </button>
      </div>
    </Modal>
  );
}
