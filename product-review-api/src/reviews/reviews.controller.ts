import {
  Controller, Get, Post, Put, Delete,
  Body, Param, UseGuards, Request
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // Get all reviews for a product (public)
  @Get('product/:productId')
  getProductReviews(@Param('productId') productId: string) {
    return this.reviewsService.getProductReviews(productId);
  }

  // Get current user's reviews including drafts (protected)
  @UseGuards(JwtAuthGuard)
  @Get('my-reviews')
  getMyReviews(@Request() req: any) {
    return this.reviewsService.getUserReviews(req.user._id);
  }

  // Create a review or draft (protected)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() body: any) {
    return this.reviewsService.create(req.user._id, body);
  }

  // Update a review (protected)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: any,
  ) {
    return this.reviewsService.update(id, req.user._id, body);
  }

  // Commit a draft to published (protected)
  @UseGuards(JwtAuthGuard)
  @Put(':id/commit')
  commit(@Param('id') id: string, @Request() req: any) {
    return this.reviewsService.commitDraft(id, req.user._id);
  }

  // Delete a review (protected)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string, @Request() req: any) {
    return this.reviewsService.delete(id, req.user._id);
  }
}