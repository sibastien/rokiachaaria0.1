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
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('raqis')
  getRaqis() {
    return this.bookingsService.getRaqis();
  }

  @Get('slots')
  getAvailableSlots(
    @Query('raqiId') raqiId: string,
    @Query('date') date: string,
    @Query('serviceType') serviceType?: string,
  ) {
    return this.bookingsService.getAvailableSlots(raqiId, date, serviceType);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('raqis/:id')
  deleteRaqi(@Param('id') id: string) {
    return this.bookingsService.deleteRaqi(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createBooking(@CurrentUser() user: any, @Body() body: any) {
    return this.bookingsService.createBooking(user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  getMyBookings(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.bookingsService.getMyBookings(
      user.id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
      status,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RAQI', 'ADMIN')
  @Get('all')
  getAllBookings(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.bookingsService.getAllBookings(
      user,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      status,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getBooking(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingsService.getBooking(user, id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancelBooking(@CurrentUser() user: any, @Param('id') id: string) {
    return this.bookingsService.cancelBooking(user, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RAQI', 'ADMIN')
  @Patch(':id/status')
  updateBookingStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('sessionLink') sessionLink?: string,
  ) {
    return this.bookingsService.updateBookingStatus(id, status, sessionLink);
  }
}
