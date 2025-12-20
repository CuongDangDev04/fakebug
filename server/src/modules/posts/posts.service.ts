import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Not, Repository } from 'typeorm';
import { Post } from 'src/entities/post.entity';
import { User } from 'src/entities/user.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { CloudinaryService } from 'src/modules/cloudinary/cloudinary.service';
import { Friendship } from 'src/entities/friendship.entity';
import { PostReport } from 'src/entities/post-report.entity';
import { ReportPostDto } from './dto/report-post.dto';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private postRepo: Repository<Post>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private cloudinaryService: CloudinaryService,
    @InjectRepository(Friendship)
    private friendshipRepo: Repository<Friendship>,
    @InjectRepository(PostReport)
    private postReportRepo: Repository<PostReport>,
  ) {}

  async create(dto: CreatePostDto, file?: Express.Multer.File) {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) {
      throw new NotFoundException('User không tồn tại');
    }

    // 1️⃣ Upload ảnh (nếu có)
    let mediaUrl: string | null = null;
    let mediaPublicId: string | null = null;

    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(
        file,
        'posts',
      );

      mediaUrl = uploadResult.url;
      mediaPublicId = uploadResult.publicId;
    }

    // 2️⃣ Xử lý share post
    let originalPost: Post | undefined;

    if (dto.originalPostId) {
      const foundOriginal = await this.postRepo.findOne({
        where: { id: dto.originalPostId },
        relations: ['user'],
      });

      if (!foundOriginal || foundOriginal.privacy !== 'public') {
        throw new BadRequestException('Chỉ có thể chia sẻ bài viết công khai');
      }

      originalPost = foundOriginal;
    }

    // 3️⃣ Quyết định trạng thái post
    const isAppeal = dto.isAppeal === true || dto.isAppeal === 'true';

    const newPost = this.postRepo.create({
      user,
      content: dto.content,
      media_url: mediaUrl,
      media_public_id: mediaPublicId,
      privacy: isAppeal ? 'private' : dto.privacy || 'friends',
      status: isAppeal ? 'pending_appeal' : 'active',
      originalPost,
      original_post_id: originalPost?.id,
    });

    return this.postRepo.save(newPost);
  }

  async getById(id: number) {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: [
        'user',
        'reactions',
        'reactions.user',
        'comments',
        'originalPost',
        'originalPost.user',
      ],
    });
    console.log('post', post);
    if (!post) throw new NotFoundException('Bài viết không tồn tại');

    return this.formatPostWithReactions(post);
  }

  async update(id: number, dto: CreatePostDto, file?: Express.Multer.File) {
  const post = await this.postRepo.findOne({
    where: { id },
    relations: ['user'],
  });

  if (!post) {
    throw new NotFoundException('Bài viết không tồn tại');
  }

  if (dto.userId && post.user.id !== Number(dto.userId)) {
    throw new BadRequestException(
      'Bạn không có quyền chỉnh sửa bài viết này',
    );
  }

  // 1️⃣ Upload ảnh mới
  if (file) {
    if (post.media_public_id) {
      await this.cloudinaryService.deleteImage(post.media_public_id);
    }

    const uploadResult = await this.cloudinaryService.uploadImage(
      file,
      'posts',
    );

    post.media_url = uploadResult.url;
    post.media_public_id = uploadResult.publicId;
  }

  // 2️⃣ Người dùng yêu cầu xóa ảnh
  if (!file && dto.removeImage === true) {
    if (post.media_public_id) {
      await this.cloudinaryService.deleteImage(post.media_public_id);
    }

    post.media_url = null;
    post.media_public_id = null;
  }

  // 3️⃣ Update nội dung
  if (dto.content !== undefined) {
    post.content = dto.content;
  }

  // 4️⃣ Update privacy nếu không phải kháng cáo
  if (dto.privacy) {
    post.privacy = dto.privacy;
  }

  // 5️⃣ Xử lý kháng cáo
  const isAppeal = dto.isAppeal === true || dto.isAppeal === 'true';
  if (isAppeal) {
    post.status = 'pending_appeal';
    post.privacy = 'private';
  }

  const savedPost = await this.postRepo.save(post);

  return this.postRepo.findOne({
    where: { id: savedPost.id },
    relations: ['user', 'comments', 'reactions'],
  });
}


  async checkFriendship(userId1: number, userId2: number): Promise<boolean> {
    const friendship = await this.friendshipRepo.findOne({
      where: [
        {
          userOne: { id: userId1 },
          userTwo: { id: userId2 },
          status: 'accepted',
        },
        {
          userOne: { id: userId2 },
          userTwo: { id: userId1 },
          status: 'accepted',
        },
      ],
    });
    return !!friendship;
  }

  // async getPostForUser(postId: number, viewerId: number) {
  //     const post = await this.postRepo.findOne({
  //         where: { id: postId },
  //         relations: ['user'],
  //     });

  //     if (!post) throw new NotFoundException('Bài viết không tồn tại');

  //     if (post.privacy === 'private' && post.user.id !== viewerId) {
  //         throw new BadRequestException('Bạn không có quyền xem bài viết này');
  //     }

  //     if (post.privacy === 'friends') {
  //         const isFriend = await this.checkFriendship(post.user.id, viewerId);
  //         if (!isFriend && post.user.id !== viewerId) {
  //             throw new BadRequestException('Bạn không có quyền xem bài viết này');
  //         }
  //     }

  //     return post;
  // }

  private buildPostQueryBuilder() {
    return this.postRepo
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('post.reactions', 'reaction')
      .leftJoinAndSelect('reaction.user', 'reactionUser')
      .leftJoinAndSelect('post.comments', 'comment')
      .leftJoinAndSelect('post.originalPost', 'originalPost')
      .leftJoinAndSelect('originalPost.user', 'originalPostUser')
      .select([
        'post',
        'user.id',
        'user.email',
        'user.first_name',
        'user.last_name',
        'user.avatar_url',
        'reaction',
        'reactionUser.id',
        'reactionUser.first_name',
        'reactionUser.last_name',
        'reactionUser.avatar_url',
        'comment',
        'originalPost',
        'originalPostUser.id',
        'originalPostUser.first_name',
        'originalPostUser.last_name',
        'originalPostUser.avatar_url',
      ]);
  }

  // Lấy các bài viết công khai nhưng loại người bị block
  async getPublicPosts(userId: number, offset = 0, limit = 5) {
    // 1. Lấy danh sách người bị block hoặc block mình
    const blockedFriendships = await this.friendshipRepo.find({
      where: [
        { userOne: { id: userId }, status: 'blocked' },
        { userTwo: { id: userId }, status: 'blocked' },
      ],
      relations: ['userOne', 'userTwo'],
    });

    const blockedIds = blockedFriendships.map((f) =>
      f.userOne.id === userId ? f.userTwo.id : f.userOne.id,
    );

    // 2. Query bài viết public, bỏ các blockedIds
    const posts = await this.postRepo.find({
      where: {
        privacy: 'public',
        ...(blockedIds.length > 0 && { user: { id: Not(In(blockedIds)) } }),
      },
      relations: [
        'user',
        'reactions',
        'reactions.user',
        'comments',
        'originalPost',
        'originalPost.user',
      ],
      order: { created_at: 'DESC' },
      skip: offset,
      take: limit,
    });

    // 3. Format và trả về
    return posts.map((post) => this.formatPostWithReactions(post));
  }

  // Lấy các bài viết riêng tư của chính người dùng
  async getPrivatePosts(userId: number, offset = 0, limit = 5) {
    const posts = await this.buildPostQueryBuilder()
      .where('post.user.id = :userId', { userId })
      .andWhere('post.privacy = :privacy', { privacy: 'private' })
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getMany();

    return posts.map((post) => this.formatPostWithReactions(post));
  }

  // Lấy bài viết của bạn bè (và chính user)
  async getFriendPosts(userId: number, offset = 0, limit = 5) {
    // Lấy danh sách bạn bè đã chấp nhận (accepted) và không bị block
    const friendships = await this.friendshipRepo.find({
      where: [
        { userOne: { id: userId }, status: 'accepted' },
        { userTwo: { id: userId }, status: 'accepted' },
      ],
      relations: ['userOne', 'userTwo'],
    });

    // Lấy danh sách các mối quan hệ bị block để loại bỏ
    const blockedRelations = await this.friendshipRepo.find({
      where: [
        { userOne: { id: userId }, status: 'blocked' },
        { userTwo: { id: userId }, status: 'blocked' },
      ],
      relations: ['userOne', 'userTwo'],
    });

    const blockedIds = blockedRelations.map((rel) =>
      rel.userOne.id === userId ? rel.userTwo.id : rel.userOne.id,
    );

    // Lọc ra các friendId hợp lệ (accepted nhưng không bị block)
    const friendIds = friendships
      .map((friendship) =>
        friendship.userOne.id === userId
          ? friendship.userTwo.id
          : friendship.userOne.id,
      )
      .filter((id) => !blockedIds.includes(id));

    // Thêm chính mình
    friendIds.push(userId);

    // Query bài viết của bạn bè và chính mình
    const posts = await this.buildPostQueryBuilder()
      .where('post.privacy = :privacy AND post.user.id IN (:...friendIds)', {
        privacy: 'friends',
        friendIds,
      })
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getMany();

    return posts.map((post) => this.formatPostWithReactions(post));
  }

  async getAllVisiblePosts(userId: number, offset = 0, limit = 5) {
    // 1. Lấy danh sách người bị block hoặc block mình
    const blockedFriendships = await this.friendshipRepo.find({
      where: [
        { userOne: { id: userId }, status: 'blocked' },
        { userTwo: { id: userId }, status: 'blocked' },
      ],
      relations: ['userOne', 'userTwo'],
    });
    const blockedIds = blockedFriendships.map((f) =>
      f.userOne.id === userId ? f.userTwo.id : f.userOne.id,
    );

    // 2. Lấy danh sách bạn bè accepted
    const friendships = await this.friendshipRepo.find({
      where: [
        { userOne: { id: userId }, status: 'accepted' },
        { userTwo: { id: userId }, status: 'accepted' },
      ],
      relations: ['userOne', 'userTwo'],
    });
    let friendIds = friendships.map((f) =>
      f.userOne.id === userId ? f.userTwo.id : f.userOne.id,
    );
    friendIds.push(userId);
    friendIds = friendIds.filter((id) => !blockedIds.includes(id));

    // 3. Query bài viết
    const qb = this.buildPostQueryBuilder();
    qb.where(
      new Brackets((qb) => {
        qb.where('post.privacy = :public', { public: 'public' })
          .orWhere(
            'post.privacy = :friends AND post.user.id IN (:...friendIds)',
            { friends: 'friends', friendIds },
          )
          .orWhere('post.privacy = :private AND post.user.id = :userId', {
            private: 'private',
            userId,
          });
      }),
    )
      .andWhere(
        blockedIds.length > 0 ? 'post.user.id NOT IN (:...blockedIds)' : '1=1',
        { blockedIds },
      )
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit);

    const posts = await qb.getMany();
    return posts.map((post) => this.formatPostWithReactions(post));
  }

  private formatPostWithReactions(post: Post) {
    const reactions = post.reactions || [];

    return {
      ...post,
      total_reactions: reactions.length,

      reacted_users: reactions.map((r) => ({
        id: r.user.id,
        first_name: r.user.first_name,
        last_name: r.user.last_name,
        avatar_url: r.user.avatar_url,
        type: r.type,
      })),

      original_post: post.originalPost
        ? {
            id: post.originalPost.id,
            content: post.originalPost.content,
            user: {
              id: post.originalPost.user.id,
              first_name: post.originalPost.user.first_name,
              last_name: post.originalPost.user.last_name,
              avatar_url: post.originalPost.user.avatar_url,
            },
          }
        : null,
    };
  }

  async delete(id: number, userId: number): Promise<{ message: string }> {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    if (post.user.id !== userId) {
      throw new BadRequestException('Bạn không có quyền xóa bài viết này');
    }

    // ❗ Không xóa ảnh nếu là post share
    if (!post.original_post_id && post.media_public_id) {
      await this.cloudinaryService.deleteImage(post.media_public_id);
    }

    await this.postRepo.remove(post);

    return { message: 'Xóa bài viết thành công' };
  }

  async getPostsMyUser(userId: number, offset = 0, limit = 5) {
    const posts = await this.buildPostQueryBuilder()
      .where('post.user.id = :userId', { userId })
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getMany();

    return posts.map((post) => this.formatPostWithReactions(post));
  }
  async reportPost(
    dto: { postId: number; reason: string },
    reporterId: number,
  ) {
    const [reporter, post] = await Promise.all([
      this.userRepo.findOne({ where: { id: reporterId } }),
      this.postRepo.findOne({ where: { id: dto.postId }, relations: ['user'] }),
    ]);

    if (!reporter) {
      throw new NotFoundException('Người báo cáo không tồn tại');
    }

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    if (reporter.id === post.user.id) {
      throw new BadRequestException(
        'Bạn không thể báo cáo bài viết của chính mình',
      );
    }

    // XÓA phần kiểm tra trùng lặp để cho phép báo cáo nhiều lần

    const newReport = this.postReportRepo.create({
      reporter,
      post,
      reportedUser: post.user,
      reason: dto.reason,
    });

    await this.postReportRepo.save(newReport);

    return { message: 'Báo cáo bài viết thành công' };
  }

  async getAllPostReport(offset = 0, limit = 10) {
    const [reports, total] = await this.postReportRepo
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.reporter', 'reporter')
      .leftJoinAndSelect('report.reportedUser', 'reportedUser')
      .leftJoinAndSelect('report.post', 'post')
      .leftJoinAndSelect('post.user', 'postOwner')
      .orderBy('report.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    const formattedReports = reports.map((r) => ({
      id: r.id,
      reason: r.reason,
      created_at: r.created_at,
      status: r.status,
      reporter: {
        id: r.reporter.id,
        first_name: r.reporter.first_name,
        last_name: r.reporter.last_name,
        avatar_url: r.reporter.avatar_url,
      },

      reportedUser: {
        id: r.reportedUser.id,
        first_name: r.reportedUser.first_name,
        last_name: r.reportedUser.last_name,
        avatar_url: r.reportedUser.avatar_url,
      },

      post: r.post
        ? {
            id: r.post.id,
            content: r.post.content,
            media_url: r.post.media_url,
            privacy: r.post.privacy,
          }
        : null, // 👈 Nếu bài viết đã bị xoá
    }));

    return {
      total,
      page: Math.floor(offset / limit) + 1,
      limit,
      data: formattedReports,
    };
  }

  async resolveReport(reportId: number, action: 'ignore' | 'remove') {
    console.log(
      `➡️ Bắt đầu xử lý báo cáo ID: ${reportId} với hành động: ${action}`,
    );

    const report = await this.postReportRepo.findOne({
      where: { id: reportId },
      relations: ['post', 'post.user'],
    });

    if (!report) {
      console.log('⛔ Không tìm thấy báo cáo');
      throw new NotFoundException('Báo cáo không tồn tại');
    }

    console.log(
      `✅ Đã tìm thấy báo cáo. Trạng thái hiện tại: ${report.status}`,
    );
    console.log(
      `📌 Thông tin bài viết: ID=${report.post?.id}, UserID=${report.post?.user?.id}`,
    );

    if (report.status !== 'pending') {
      console.log('⚠️ Báo cáo đã được xử lý trước đó');
      throw new BadRequestException('Báo cáo này đã được xử lý');
    }

    if (action === 'remove') {
      report.status = 'removed';
      await this.postReportRepo.save(report); // Lưu trạng thái báo cáo trước
      console.log(
        '🗑️ Báo cáo đã cập nhật trạng thái "removed", chuẩn bị xoá bài viết...',
      );

      const postId = report.post?.id;

      if (typeof postId === 'undefined') {
        throw new BadRequestException('postId is required');
      }

      await this.postRepo.delete(postId); // Xoá bài viết
      console.log(`✅ Đã xoá bài viết ID=${postId}`);

      report.post = null; // 👈 Gỡ liên kết trước khi save lần 2
    } else if (action === 'ignore') {
      report.status = 'ignored';
      console.log('🚫 Đánh dấu báo cáo là "ignored"');
    }

    const savedReport = await this.postReportRepo.save(report);
    console.log('✅ Báo cáo đã được cập nhật xong');
    return savedReport;
  }

  async countPendingPostReports(): Promise<number> {
    return await this.postReportRepo.count({ where: { status: 'pending' } });
  }

  // Lấy số lượng báo cáo bài viết theo trạng thái (pending, resolved, ignored)
  async getPostReportCountByStatus() {
    const result = await this.postReportRepo
      .createQueryBuilder('report')
      .select('report.status', 'status')
      .addSelect('COUNT(report.id)', 'count')
      .groupBy('report.status')
      .getRawMany();

    // Chuẩn hóa kết quả thành object { pending, ignored, removed }
    const counts = {
      pending: 0,
      ignored: 0,
      removed: 0,
    };

    result.forEach((row) => {
      if (row.status in counts) {
        counts[row.status] = parseInt(row.count, 10);
      }
    });

    return counts;
  }

  // Lấy số lượng bài viết theo loại privacy (public, friends, private)
  async getPostCountByPrivacy() {
    const result = await this.postRepo
      .createQueryBuilder('post')
      .select('post.privacy', 'privacy')
      .addSelect('COUNT(post.id)', 'count')
      .groupBy('post.privacy')
      .getRawMany();

    const counts = {
      public: 0,
      friends: 0,
      private: 0,
    };

    result.forEach((row) => {
      counts[row.privacy] = parseInt(row.count, 10);
    });

    return counts;
  }

  //lấy danh sách bài viết trong profile của user khác
  async getPostsOfOtherUser(
    viewerId: number,
    targetUserId: number,
    offset = 0,
    limit = 5,
  ) {
    // 1. Kiểm tra block
    const blocked = await this.friendshipRepo.findOne({
      where: [
        {
          userOne: { id: viewerId },
          userTwo: { id: targetUserId },
          status: 'blocked',
        },
        {
          userOne: { id: targetUserId },
          userTwo: { id: viewerId },
          status: 'blocked',
        },
      ],
    });

    if (blocked) {
      return []; // hoặc throw ForbiddenException
    }

    // 2. Kiểm tra có phải bạn bè không
    const isFriend = await this.friendshipRepo.findOne({
      where: [
        {
          userOne: { id: viewerId },
          userTwo: { id: targetUserId },
          status: 'accepted',
        },
        {
          userOne: { id: targetUserId },
          userTwo: { id: viewerId },
          status: 'accepted',
        },
      ],
    });

    // 3. Query bài viết
    const qb = this.buildPostQueryBuilder();

    qb.where('post.user.id = :targetUserId', { targetUserId })
      .andWhere(
        isFriend ? 'post.privacy IN (:...privacies)' : 'post.privacy = :public',
        isFriend ? { privacies: ['public', 'friends'] } : { public: 'public' },
      )
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit);

    const posts = await qb.getMany();
    return posts.map((post) => this.formatPostWithReactions(post));
  }

  // ✅ Lấy danh sách bài viết kháng cáo (pending_appeal + reject)
  async getAllPostAppeals(offset = 0, limit = 10) {
    const [posts, total] = await this.postRepo
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .where('post.status IN (:...statuses)', {
        statuses: ['pending_appeal', 'reject'],
      })
      .orderBy('post.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    const formattedPosts = posts.map((p) => ({
      id: p.id,
      content: p.content,
      media_url: p.media_url,
      status: p.status,
      created_at: p.created_at,
      user: {
        id: p.user.id,
        first_name: p.user.first_name,
        last_name: p.user.last_name,
        avatar_url: p.user.avatar_url,
      },
    }));

    return {
      total,
      page: Math.floor(offset / limit) + 1,
      limit,
      data: formattedPosts,
    };
  }
  // ✅ Admin duyệt kháng cáo
  async approvePostAppeal(postId: number) {
    const post = await this.postRepo.findOne({
      where: { id: postId },
      relations: ['user'],
    });

    if (!post) {
      throw new NotFoundException('Bài viết không tồn tại');
    }

    if (post.status !== 'pending_appeal') {
      throw new BadRequestException('Bài viết không ở trạng thái kháng cáo');
    }

    post.status = 'active';
    post.privacy = 'friends'; // hoặc public nếu bạn muốn

    await this.postRepo.save(post);

    return {
      message: 'Kháng cáo đã được duyệt, bài viết được khôi phục',
    };
  }
// ❌ Admin từ chối kháng cáo và xóa bài viết
async rejectPostAppeal(postId: number) {
  const post = await this.postRepo.findOne({
    where: { id: postId },
  });

  if (!post) {
    throw new NotFoundException('Bài viết không tồn tại');
  }

  if (post.status !== 'pending_appeal') {
    throw new BadRequestException('Bài viết không ở trạng thái kháng cáo');
  }

  // Nếu bạn muốn xóa bài viết
  await this.postRepo.remove(post);

  return {
    message: 'Kháng cáo đã bị từ chối và bài viết đã bị xóa',
  };
}

}
