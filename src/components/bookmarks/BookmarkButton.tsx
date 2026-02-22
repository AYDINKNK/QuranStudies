/**
 * BookmarkButton - Toggle bookmark for a verse with color picker
 */

import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bookmarkRepo, BookmarkRow } from '../../database/repositories';

const BOOKMARK_COLORS = [
  { id: '#059669', name: 'Yeşil' },
  { id: '#3B82F6', name: 'Mavi' },
  { id: '#EF4444', name: 'Kırmızı' },
  { id: '#F59E0B', name: 'Sarı' },
  { id: '#8B5CF6', name: 'Mor' },
  { id: '#EC4899', name: 'Pembe' },
];

interface BookmarkButtonProps {
  surahId: number;
  ayahNumber: number;
  primaryColor: string;
  textColor: string;
  size?: number;
}

export function BookmarkButton({
  surahId,
  ayahNumber,
  primaryColor,
  textColor,
  size = 22,
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmark, setBookmark] = useState<BookmarkRow | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);

  useEffect(() => {
    checkBookmark();
  }, [surahId, ayahNumber]);

  async function checkBookmark() {
    const bookmarked = await bookmarkRepo.isBookmarked(surahId, ayahNumber);
    setIsBookmarked(bookmarked);

    if (bookmarked) {
      const all = await bookmarkRepo.getBySurah(surahId);
      const found = all.find(b => b.ayah_number === ayahNumber);
      setBookmark(found || null);
    }
  }

  async function toggleBookmark() {
    if (isBookmarked) {
      await bookmarkRepo.removeByVerse(surahId, ayahNumber);
      setIsBookmarked(false);
      setBookmark(null);
    } else {
      const newBookmark = await bookmarkRepo.add(surahId, ayahNumber);
      setIsBookmarked(true);
      setBookmark(newBookmark);
    }
  }

  async function changeColor(color: string) {
    if (bookmark) {
      await bookmarkRepo.update(bookmark.id, { color });
      setBookmark({ ...bookmark, color });
    }
    setShowColorPicker(false);
  }

  return (
    <>
      <Pressable
        onPress={toggleBookmark}
        onLongPress={() => isBookmarked && setShowColorPicker(true)}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={isBookmarked ? 'Yer imini kaldır' : 'Yer imi ekle'}
        hitSlop={10}
      >
        <Ionicons
          name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
          size={size}
          color={isBookmarked ? (bookmark?.color || primaryColor) : textColor}
        />
      </Pressable>

      {/* Color Picker Modal */}
      <Modal
        visible={showColorPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowColorPicker(false)}
        >
          <View style={styles.colorPickerContainer}>
            <Text style={styles.colorPickerTitle}>Renk Seçin</Text>
            <View style={styles.colorGrid}>
              {BOOKMARK_COLORS.map((color) => (
                <Pressable
                  key={color.id}
                  onPress={() => changeColor(color.id)}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color.id },
                    bookmark?.color === color.id && styles.colorOptionActive,
                  ]}
                  accessibilityLabel={color.name}
                >
                  {bookmark?.color === color.id && (
                    <Ionicons name="checkmark" size={18} color="#fff" />
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorPickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: 280,
    alignItems: 'center',
  },
  colorPickerTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 16,
    color: '#111',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionActive: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});
