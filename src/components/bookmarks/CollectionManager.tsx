/**
 * CollectionManager - Create and manage bookmark collections
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  TextInput,
  Modal,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bookmarkRepo, CollectionRow } from '../../database/repositories';

const COLLECTION_COLORS = [
  '#059669', '#3B82F6', '#EF4444', '#F59E0B',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
];

const COLLECTION_ICONS = [
  'folder', 'bookmark', 'heart', 'star',
  'flag', 'pricetag', 'book', 'document-text',
] as const;

interface CollectionManagerProps {
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  borderColor: string;
  onSelectCollection: (collectionId: number) => void;
}

export function CollectionManager({
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  borderColor,
  onSelectCollection,
}: CollectionManagerProps) {
  const [collections, setCollections] = useState<CollectionRow[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(COLLECTION_COLORS[0]);
  const [newIcon, setNewIcon] = useState<string>(COLLECTION_ICONS[0]);

  const loadCollections = useCallback(async () => {
    try {
      const data = await bookmarkRepo.getAllCollections();
      setCollections(data);
    } catch (error) {
      console.error('Error loading collections:', error);
    }
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const handleCreate = async () => {
    if (!newName.trim()) return;

    try {
      await bookmarkRepo.addCollection(newName.trim(), newColor, newIcon);
      setNewName('');
      setNewColor(COLLECTION_COLORS[0]);
      setNewIcon(COLLECTION_ICONS[0]);
      setShowCreateModal(false);
      loadCollections();
    } catch (error) {
      console.error('Error creating collection:', error);
    }
  };

  const handleDelete = async (collection: CollectionRow) => {
    if (Platform.OS === 'web') {
      await bookmarkRepo.removeCollection(collection.id);
      loadCollections();
      return;
    }

    Alert.alert(
      'Koleksiyonu Sil',
      `"${collection.name}" koleksiyonunu silmek istiyor musunuz? Koleksiyondaki yer imleri silinmez.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            await bookmarkRepo.removeCollection(collection.id);
            loadCollections();
          },
        },
      ]
    );
  };

  const renderCollection = ({ item }: { item: CollectionRow }) => (
    <Pressable
      style={({ pressed }) => [
        styles.collectionCard,
        { backgroundColor: cardBackground, borderColor },
        pressed && styles.collectionCardPressed,
      ]}
      onPress={() => onSelectCollection(item.id)}
    >
      <View style={styles.collectionLeft}>
        <View style={[styles.collectionIcon, { backgroundColor: `${item.color}20` }]}>
          <Ionicons
            name={(item.icon || 'folder') as any}
            size={22}
            color={item.color}
          />
        </View>
        <View style={styles.collectionInfo}>
          <Text style={[styles.collectionName, { color: textColor }]}>
            {item.name}
          </Text>
        </View>
      </View>
      <View style={styles.collectionRight}>
        <Pressable onPress={() => handleDelete(item)} hitSlop={10}>
          <Ionicons name="ellipsis-vertical" size={18} color={secondaryTextColor} />
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Header with Add Button */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>Koleksiyonlar</Text>
        <Pressable
          style={[styles.addButton, { backgroundColor: primaryColor }]}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Yeni</Text>
        </Pressable>
      </View>

      {/* Collections List */}
      <FlatList
        data={collections}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCollection}
        contentContainerStyle={[
          styles.listContent,
          collections.length === 0 && styles.listContentEmpty,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={48} color={secondaryTextColor} />
            <Text style={[styles.emptyTitle, { color: textColor }]}>
              Henüz koleksiyon yok
            </Text>
            <Text style={[styles.emptySubtitle, { color: secondaryTextColor }]}>
              Yer imlerinizi düzenlemek için koleksiyon oluşturun
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Create Collection Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowCreateModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: cardBackground }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>
              Yeni Koleksiyon
            </Text>

            <TextInput
              style={[styles.modalInput, { color: textColor, borderColor }]}
              placeholder="Koleksiyon adı"
              placeholderTextColor={secondaryTextColor}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />

            {/* Color Selection */}
            <Text style={[styles.modalLabel, { color: secondaryTextColor }]}>
              Renk
            </Text>
            <View style={styles.colorGrid}>
              {COLLECTION_COLORS.map((color) => (
                <Pressable
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    newColor === color && styles.colorOptionActive,
                  ]}
                  onPress={() => setNewColor(color)}
                >
                  {newColor === color && (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  )}
                </Pressable>
              ))}
            </View>

            {/* Icon Selection */}
            <Text style={[styles.modalLabel, { color: secondaryTextColor }]}>
              Simge
            </Text>
            <View style={styles.iconGrid}>
              {COLLECTION_ICONS.map((icon) => (
                <Pressable
                  key={icon}
                  style={[
                    styles.iconOption,
                    { borderColor: newIcon === icon ? newColor : borderColor },
                    newIcon === icon && { backgroundColor: `${newColor}15` },
                  ]}
                  onPress={() => setNewIcon(icon)}
                >
                  <Ionicons
                    name={icon as any}
                    size={20}
                    color={newIcon === icon ? newColor : secondaryTextColor}
                  />
                </Pressable>
              ))}
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancel}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={[styles.modalCancelText, { color: secondaryTextColor }]}>
                  İptal
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalConfirm,
                  { backgroundColor: primaryColor },
                  !newName.trim() && { opacity: 0.5 },
                ]}
                onPress={handleCreate}
                disabled={!newName.trim()}
              >
                <Text style={styles.modalConfirmText}>Oluştur</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  separator: {
    height: 8,
  },
  collectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  collectionCardPressed: {
    opacity: 0.8,
  },
  collectionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  collectionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  collectionInfo: {
    flex: 1,
  },
  collectionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  collectionRight: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: 320,
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancel: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalConfirm: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  modalConfirmText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
