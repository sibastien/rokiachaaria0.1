import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ForumService } from './forum.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  // ── Categories ────────────────────────────────────────────────────────────
  @Get('categories')
  getCategories() {
    return this.forumService.getCategories();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('categories')
  createCategory(@Body() body: any) {
    return this.forumService.createCategory(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('categories/:id')
  updateCategory(@Param('id') id: string, @Body() body: any) {
    return this.forumService.updateCategory(id, body);
  }

  // ── Reports ───────────────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Post('reports')
  createReport(@CurrentUser() user: any, @Body() body: any) {
    return this.forumService.createReport(user, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MODERATOR', 'ADMIN')
  @Get('reports')
  getReports(
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.forumService.getReports(
      status,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MODERATOR', 'ADMIN')
  @Patch('reports/:id')
  resolveReport(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('resolutionNote') resolutionNote?: string,
  ) {
    return this.forumService.resolveReport(user.id, id, status, resolutionNote);
  }

  // ── Logs & Activity ───────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MODERATOR', 'ADMIN')
  @Get('moderation-logs')
  getModerationLogs(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.forumService.getModerationLogs(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @UseGuards(OptionalAuthGuard)
  @Get('users/:id/activity')
  getUserActivity(@Param('id') id: string) {
    return this.forumService.getUserActivity(id);
  }

  // ── Moderation Queue ──────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RAQI', 'MODERATOR', 'ADMIN')
  @Get('pending')
  getPendingPosts(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.forumService.getPendingPosts(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  // ── Replies ───────────────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Put('replies/:replyId')
  updateReply(@CurrentUser() user: any, @Param('replyId') replyId: string, @Body() body: any) {
    return this.forumService.updateReply(user, replyId, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('replies/:replyId')
  deleteReply(@CurrentUser() user: any, @Param('replyId') replyId: string) {
    return this.forumService.deleteReply(user, replyId);
  }

  // ── Topics (CRUD & Interactions) ──────────────────────────────────────────
  @Get()
  getPosts(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sort') sort?: string,
  ) {
    return this.forumService.getPosts(
      category,
      search,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
      sort,
    );
  }

  @UseGuards(OptionalAuthGuard)
  @Post()
  createPost(@CurrentUser() user: any, @Body() body: any) {
    return this.forumService.createPost(user, body);
  }

  @UseGuards(OptionalAuthGuard)
  @Get(':id')
  getPost(@CurrentUser() user: any, @Param('id') id: string) {
    return this.forumService.getPost(user, id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updatePost(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    return this.forumService.updatePost(user, id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deletePost(@CurrentUser() user: any, @Param('id') id: string) {
    return this.forumService.deletePost(user, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/replies')
  addReply(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    return this.forumService.addReply(user, id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  toggleLike(@CurrentUser() user: any, @Param('id') id: string) {
    return this.forumService.toggleLike(user.id, id);
  }

  // ── Topic Moderation ──────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MODERATOR', 'ADMIN')
  @Patch(':id/pin')
  togglePin(@CurrentUser() user: any, @Param('id') id: string) {
    return this.forumService.togglePin(user.id, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('MODERATOR', 'ADMIN')
  @Patch(':id/lock')
  toggleLock(@CurrentUser() user: any, @Param('id') id: string) {
    return this.forumService.toggleLock(user.id, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RAQI', 'MODERATOR', 'ADMIN')
  @Patch(':id/status')
  moderatePost(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('moderatorNote') moderatorNote?: string,
  ) {
    return this.forumService.moderatePost(user.id, id, status, moderatorNote);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RAQI', 'ADMIN')
  @Patch(':id/reply')
  setOfficialReply(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('officialReply') officialReply: string,
  ) {
    return this.forumService.setOfficialReply(user.id, id, officialReply);
  }
}
