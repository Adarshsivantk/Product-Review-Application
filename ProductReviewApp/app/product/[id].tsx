import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import api from '../../src/utils/api';

interface Product {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  price?: number;
  image?: string;
}

interface Review {
  _id: string;
  rating: number;
  comment: string;
  isDraft?: boolean;
  createdAt?: string;
  user?: {
    name?: string;
    email?: string;
  };
}

export default function ProductDetailPage() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchProduct = async () => {
    try {
      setLoading(true);

      const productRes = await api.get(`/products/${id}`);
      setProduct(productRes.data);

      const reviewsRes = await api.get(`/reviews/product/${id}`);
      setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : []);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to fetch product details'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
  useCallback(() => {
    if (id) {
      fetchProduct();
    }
  }, [id])
);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E40AF" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Product not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen}>
      <Image
        source={{
          uri:
            product.image ||
            'https://via.placeholder.com/300x300.png?text=No+Image',
        }}
        style={styles.image}
      />

      <View style={styles.content}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.category}>{product.category || 'Uncategorized'}</Text>
        <Text style={styles.price}>
          {typeof product.price === 'number' ? `₹${product.price}` : 'Price unavailable'}
        </Text>
        <Text style={styles.description}>
          {product.description || 'No description available'}
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            router.push({
              pathname: '/review/add',
              params: { productId: product._id },
            })
          }
        >
          <Text style={styles.buttonText}>Add Review</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Reviews</Text>

        {reviews.length === 0 ? (
          <Text style={styles.noReviews}>No reviews yet</Text>
        ) : (
          reviews.map((review) => (
            <View key={review._id} style={styles.reviewCard}>
              <Text style={styles.reviewRating}>Rating: {review.rating}/5</Text>
              <Text style={styles.reviewComment}>{review.comment}</Text>
              <Text style={styles.reviewUser}>
                {review.user?.name || review.user?.email || 'Anonymous'}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  image: {
    width: '100%',
    height: 280,
    backgroundColor: '#E5E7EB',
  },
  content: {
    padding: 16,
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  category: {
    marginTop: 8,
    color: '#1E40AF',
    fontWeight: '600',
    fontSize: 15,
  },
  price: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    color: '#059669',
  },
  description: {
    marginTop: 16,
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1E40AF',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 12,
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  noReviews: {
    color: '#6B7280',
    fontSize: 15,
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewRating: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E40AF',
  },
  reviewComment: {
    marginTop: 8,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  reviewUser: {
    marginTop: 10,
    fontSize: 13,
    color: '#6B7280',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});