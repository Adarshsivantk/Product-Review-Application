import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from './review.schema';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
  ) {}

  // Get all published reviews for a product
  async getProductReviews(productId: string): Promise<ReviewDocument[]> {
    return this.reviewModel
      .find({ product: productId, isDraft: false })
      .populate('user', 'name email')
      .exec();
  }

  // Get all reviews (including drafts) by a specific user
  async getUserReviews(userId: string): Promise<ReviewDocument[]> {
    return this.reviewModel
      .find({ user: userId })
      .populate('product', 'name image')
      .exec();
  }

  // Create a review (can be draft or published)
  async create(userId: string, data: any): Promise<ReviewDocument> {
    const review = new this.reviewModel({
      user: userId,
      product: data.productId,
      rating: data.rating,
      comment: data.comment,
      isDraft: data.isDraft ?? false,
    });
    return review.save();
  }

  // Update a review
  async update(reviewId: string, userId: string, data: any): Promise<ReviewDocument> {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) throw new NotFoundException('Review not found');

    // Only the owner can edit
    if (review.user.toString() !== userId.toString()) {
      throw new ForbiddenException('You can only edit your own reviews');
    }

    if (data.rating !== undefined) review.rating = data.rating;
    if (data.comment !== undefined) review.comment = data.comment;
    if (data.isDraft !== undefined) review.isDraft = data.isDraft;

    return review.save();
  }

  // Delete a review
  async delete(reviewId: string, userId: string): Promise<void> {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) throw new NotFoundException('Review not found');

    // Only the owner can delete
    if (review.user.toString() !== userId.toString()) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.reviewModel.findByIdAndDelete(reviewId);
  }

  // Commit a draft — publish it
  async commitDraft(reviewId: string, userId: string): Promise<ReviewDocument> {
    return this.update(reviewId, userId, { isDraft: false });
  }
}