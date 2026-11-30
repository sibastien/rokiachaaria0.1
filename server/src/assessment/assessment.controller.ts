import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('assessment')
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  @Post('start')
  startAssessment() {
    return this.assessmentService.startAssessment();
  }

  @Post('quick')
  saveQuickAssessment(@Body() body: any) {
    return this.assessmentService.saveQuickAssessment(body);
  }

  @Post('detailed')
  saveDetailedAssessment(@Body() body: any) {
    return this.assessmentService.saveDetailedAssessment(body);
  }

  @Get('status/:token')
  getAssessmentStatus(@Param('token') token: string) {
    return this.assessmentService.getAssessmentStatus(token);
  }

  @Delete(':token')
  deleteOwnAssessment(@Param('token') token: string) {
    return this.assessmentService.deleteOwnAssessment(token);
  }

  // ── Admin Endpoints ───────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/metrics')
  adminGetMetrics() {
    return this.assessmentService.adminGetMetrics();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin')
  adminListAssessments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.assessmentService.adminListAssessments(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      status,
      search,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/:id')
  adminGetAssessment(@Param('id') id: string) {
    return this.assessmentService.adminGetAssessment(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('admin/:id')
  adminUpdateAssessment(@Param('id') id: string, @Body() body: any) {
    return this.assessmentService.adminUpdateAssessment(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('admin/:id')
  adminDeleteAssessment(@Param('id') id: string) {
    return this.assessmentService.adminDeleteAssessment(id);
  }
}
