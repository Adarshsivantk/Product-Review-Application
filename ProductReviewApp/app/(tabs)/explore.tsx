import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import api from '../../src/utils/api';
import { useAuth } from '../../src/context/AuthContext';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  isDraft?: boolean;
  productId?: string;
  product?: {
    _id: string;
    name?: string;
  };
}

export default function MyReviewsPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reviews/my-reviews');
      setReviews(Array.isArray(data) ? data : []);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to fetch your reviews'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReviews();
    }, [])
  );

  const handleDelete = async (reviewId: string) => {
    Alert.alert('Delete Review', 'Are you sure you want to delete this review?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/reviews/${reviewId}`);
            fetchReviews();
          } catch (error: any) {
            Alert.alert(
              'Delete failed',
              error?.response?.data?.message || 'Unable to delete review'
            );
          }
        },
      },
    ]);
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch {
      Alert.alert('Error', 'Logout failed');
    }
  };

  const renderItem = ({ item }: { item: Review }) => (
    <View style={styles.card}>
      <Text style={styles.productName}>{item.product?.name || 'Product'}</Text>
      <Text style={styles.rating}>Rating: {item.rating}/5</Text>
      <Text style={styles.comment}>{item.comment}</Text>
      <Text style={styles.status}>{item.isDraft ? 'Draft' : 'Published'}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.smallButton, styles.editButton]}
          onPress={() =>
            router.push({
              pathname: '/review/edit',
              params: {
                reviewId: item._id,
                rating: String(item.rating),
                comment: item.comment,
                isDraft: String(Boolean(item.isDraft)),
              },
            })
          }
        >
          <Text style={styles.smallButtonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.smallButton, styles.deleteButton]}
          onPress={() => handleDelete(item._id)}
        >
          <Text style={styles.smallButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E40AF" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Reviews</Text>
          <Text style={styles.headerSub}>Manage your reviews</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onRefresh={fetchReviews}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text>No reviews found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  headerSub: {
    marginTop: 4,
    color: '#6B7280',
  },
  logoutBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  rating: {
    marginTop: 8,
    color: '#1E40AF',
    fontWeight: '700',
  },
  comment: {
    marginTop: 8,
    color: '#4B5563',
    lineHeight: 20,
  },
  status: {
    marginTop: 8,
    color: '#6B7280',
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 10,
  },
  smallButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#1E40AF',
  },
  deleteButton: {
    backgroundColor: '#DC2626',
  },
  smallButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});