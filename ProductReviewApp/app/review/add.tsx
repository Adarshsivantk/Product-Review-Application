import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../src/utils/api';

export default function AddReviewPage() {
  const { productId } = useLocalSearchParams();
  const router = useRouter();

  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [isDraft, setIsDraft] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const numericRating = Number(rating);

    if (!productId) {
      Alert.alert('Error', 'Product ID is missing');
      return;
    }

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      Alert.alert('Validation', 'Rating must be between 1 and 5');
      return;
    }

    if (!comment.trim()) {
      Alert.alert('Validation', 'Comment is required');
      return;
    }

    try {
      setLoading(true);

      await api.post('/reviews', {
        productId,
        rating: numericRating,
        comment: comment.trim(),
        isDraft,
      });

      Alert.alert('Success', 'Review added successfully');
      router.back();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to add review'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Review</Text>

      <Text style={styles.label}>Rating (1 to 5)</Text>
      <TextInput
        style={styles.input}
        value={rating}
        onChangeText={setRating}
        keyboardType="numeric"
        placeholder="Enter rating"
      />

      <Text style={styles.label}>Comment</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={comment}
        onChangeText={setComment}
        placeholder="Write your review"
        multiline
        numberOfLines={5}
      />

      <View style={styles.switchRow}>
        <Text style={styles.label}>Save as draft</Text>
        <Switch value={isDraft} onValueChange={setIsDraft} />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Submit Review</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 20,
  },
  label: {
    marginTop: 12,
    marginBottom: 8,
    color: '#374151',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  switchRow: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    marginTop: 28,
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
});