"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Ban,
} from "lucide-react";

import { postService } from "@/services/postService";
import { notificationService } from "@/services/notificationService";
import { useUserStore } from "@/stores/userStore";
import { PostAppeal } from "@/types/postAppeal";

export default function AdminPostAppealManager() {
  const [appeals, setAppeals] = useState<PostAppeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const itemsPerPage = 10;
  const adminInfo = useUserStore((state) => state.user);

  const fetchAppeals = async () => {
    setLoading(true);
    try {
      const res = await postService.getAllPostAppeals(page, itemsPerPage);
      setAppeals(res.data);
      setTotal(res.total);
    } catch {
      toast.error("Không thể tải danh sách kháng cáo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppeals();
  }, [page]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const handleResolve = async (
    postId: number,
    action: "approve" | "reject"
  ) => {
    try {
      const appeal = appeals.find((a) => a.id === postId);
      if (!appeal) return;

      const postLink = `/bai-viet/${appeal.id}`;

      if (action === "approve") {
        await postService.approvePostAppeal(postId);
        toast.success("Đã chấp nhận kháng cáo, bài viết được khôi phục");

        await notificationService.sendNotification(
          appeal.user.id,
          "Kháng cáo của bạn đã được duyệt. Bài viết đã được khôi phục.",
          postLink,
          "/lg.png"
        );
      } else {
        await postService.rejectPostAppeal(postId);
        toast.info("Đã từ chối kháng cáo");

        await notificationService.sendNotification(
          appeal.user.id,
          "Kháng cáo của bạn đã bị từ chối. Quyết định gỡ bài được giữ nguyên.",
          postLink,
          "/lg.png"
        );
      }

      fetchAppeals();
    } catch {
      toast.error("Xử lý kháng cáo thất bại");
    }
  };

  if (!adminInfo) return null;

  const statusLabel = {
    pending_appeal: {
      text: "Đang chờ",
      color: "bg-yellow-100 text-yellow-800",
    },
    reject: { text: "Đã từ chối", color: "bg-red-100 text-red-800" },
    active: { text: "Đã duyệt", color: "bg-green-100 text-green-800" },
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="pb-2 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl md:text-3xl font-bold">
          Quản lý kháng cáo bài viết
        </h2>
      </div>

      {loading ? (
        <div className="text-center py-10 animate-pulse text-gray-500">
          Đang tải danh sách kháng cáo...
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-border shadow-md">
  <table className="min-w-full bg-white dark:bg-dark-card text-sm">
    <thead className="bg-gray-300 dark:bg-gray-800">
      <tr className="font-semibold text-left">
        <th className="px-4 py-3">#</th>
        <th className="px-4 py-3">Người kháng cáo</th>
        <th className="px-4 py-3">Link bài viết</th>
        <th className="px-4 py-3">Trạng thái</th>
        <th className="px-4 py-3">Thời gian</th>
        <th className="px-4 py-3">Hành động</th>
      </tr>
    </thead>

    <tbody className="divide-y">
      {appeals.map((a, i) => (
        <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-dark-hover">
          <td className="px-4 py-3 text-center">
            {(page - 1) * itemsPerPage + i + 1}
          </td>

          <td className="px-4 py-3">
            <div className="flex items-center gap-2">
              <img
                src={a.user.avatar_url}
                alt={`${a.user.first_name} ${a.user.last_name}`}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span>{a.user.first_name} {a.user.last_name}</span>
            </div>
          </td>

          <td className="px-4 py-3">
            <Link
              href={`/bai-viet/${a.id}`}
              target="_blank"
              className="text-blue-600 flex items-center gap-1 hover:underline"
            >
              Xem bài <ExternalLink size={14} />
            </Link>
          </td>

          <td className="px-2 py-3 text-left">
            <span className={`px-2 py-1 text-xs rounded font-medium ${statusLabel[a.status]?.color}`}>
              {statusLabel[a.status]?.text || "Không xác định"}
            </span>
          </td>

          <td className="px-4 py-3 text-gray-500 text-left">
            {new Date(a.created_at).toLocaleString("vi-VN")}
          </td>

          <td className="px-4 py-3 text-left">
            {a.status === "pending_appeal" ? (
              <div className="flex justify-start gap-2">
                <button
                  onClick={() => handleResolve(a.id, "approve")}
                  className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-1"
                >
                  <ShieldCheck size={14} /> Duyệt
                </button>
                <button
                  onClick={() => handleResolve(a.id, "reject")}
                  className="px-2 py-1 text-xs bg-gray-300 rounded hover:bg-gray-400 flex items-center gap-1"
                >
                  <Ban size={14} /> Từ chối
                </button>
              </div>
            ) : (
              <span className="text-xs italic text-gray-400">Đã xử lý</span>
            )}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>


          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-4">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 py-1">
              Trang {page} / {totalPages || 1}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
