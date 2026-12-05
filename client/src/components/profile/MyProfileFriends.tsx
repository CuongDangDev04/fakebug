import { useState, useEffect } from 'react';
import { UserRound, UserMinus } from 'lucide-react';
import { useFriendship } from '@/hooks/useFriendship';
import { useUserStore } from '@/stores/userStore';
import type { Friend, FriendsResponse } from '@/types/friendship';
import Link from 'next/link';
import { ConfirmDelete } from '../common/ui/ConfirmDelete';
import { toast } from 'sonner';

export default function MyProfileFriends() {
    const [friendsData, setFriendsData] = useState<FriendsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const { unfriend, getOtherUserFriends } = useFriendship();
    const currentUser = useUserStore(state => state.user);

    useEffect(() => {
        const loadFriends = async () => {
            if (!currentUser?.id) return;
            
            try {
                setLoading(true);
                const response = await getOtherUserFriends(currentUser.id);
                setFriendsData(response);
            } catch (error) {
                console.error('Error loading friends:', error);
            } finally {
                setLoading(false);
            }
        };

        loadFriends();
    }, [currentUser?.id]);

    const handleUnfriend = async (friendId: number) => {
        const success = await unfriend(friendId);
        if (success && friendsData) {
            setFriendsData({
                ...friendsData,
                friends: friendsData.friends.filter(friend => friend.id !== friendId)
            });
            toast.success("Huỷ kết bạn thành công")
        }
    };

    // Mở modal xác nhận qua ConfirmDelete
    const confirmUnfriend = (friendId: number) => {
        ConfirmDelete({
            title: 'Xác nhận huỷ kết bạn',
            description: 'Bạn có chắc chắn muốn huỷ kết bạn với người này?',
            confirmText: 'Huỷ kết bạn',
            cancelText: 'Hủy',
            onConfirm: () => handleUnfriend(friendId)
        });
    };

    if (loading) {
        return <div className="app-card p-5 text-sm text-gray-500 dark:text-dark-text-secondary">Đang tải bạn bè...</div>;
    }

    if (!friendsData || friendsData.friends.length === 0) {
        return <div className="app-card p-5 text-sm text-gray-500 dark:text-dark-text-secondary">Chưa có bạn bè nào.</div>;
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {friendsData.friends.map((friend: Friend) => (
                <div key={friend.id} className="app-card flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link href={`/trang-ca-nhan/${friend.id}`} className="flex min-w-0 items-center gap-3">
                        <img
                            src={friend.avatar || '/default-avatar.png'}
                            alt=""
                            className="h-16 w-16 shrink-0 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-dark-text-primary">
                                {friend.firstName} {friend.lastName}
                            </h3>
                            {friend.mutualCount > 0 && (
                                <p className="text-sm text-gray-500 dark:text-dark-text-secondary flex items-center gap-1">
                                    <UserRound size={14} />
                                    {friend.mutualCount} bạn chung
                                </p>
                            )}
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => confirmUnfriend(friend.id)}
                        className="ui-btn ui-btn-secondary w-full sm:w-auto"
                    >
                        <UserMinus className="w-4 h-4" />
                        <span>Hủy kết bạn</span>
                    </button>
                </div>
            ))}
        </div>
    );
}
