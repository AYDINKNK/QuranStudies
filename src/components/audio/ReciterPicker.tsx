/**
 * ReciterPicker - Select Quran reciter (Hafız) with expanded list
 */

import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RECITERS } from '../../services/audioService';

interface ReciterPickerProps {
  selectedId: number;
  onSelect: (id: number) => void;
  primaryColor: string;
  textColor: string;
  cardBackground: string;
}

export function ReciterPicker({
  selectedId,
  onSelect,
  primaryColor,
  textColor,
  cardBackground,
}: ReciterPickerProps) {
  const [visible, setVisible] = useState(false);

  const selectedReciter = RECITERS.find(r => r.id === selectedId) || RECITERS[0];

  return (
    <>
      <Pressable
        onPress={() => setVisible(true)}
        style={[styles.trigger, { backgroundColor: `${primaryColor}15`, borderColor: `${primaryColor}30` }]}
      >
        <Ionicons name="mic-outline" size={18} color={primaryColor} />
        <Text style={[styles.triggerText, { color: textColor }]} numberOfLines={1}>
          {selectedReciter.name}
        </Text>
        <Ionicons name="chevron-down" size={16} color={primaryColor} />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={[styles.modal, { backgroundColor: cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: textColor }]}>Kari Seçimi</Text>
              <Pressable onPress={() => setVisible(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={textColor} />
              </Pressable>
            </View>

            <FlatList
              data={RECITERS as unknown as Array<typeof RECITERS[number]>}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    onSelect(item.id);
                    setVisible(false);
                  }}
                  style={[
                    styles.reciterItem,
                    item.id === selectedId && { backgroundColor: `${primaryColor}15` },
                  ]}
                >
                  <View style={styles.reciterInfo}>
                    <Text style={[styles.reciterName, { color: textColor }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.reciterNameAr, { color: `${textColor}80` }]}>
                      {item.nameAr}
                    </Text>
                  </View>
                  <View style={styles.reciterMeta}>
                    <Text style={[styles.reciterStyle, { color: primaryColor }]}>
                      {item.style}
                    </Text>
                    {item.id === selectedId && (
                      <Ionicons name="checkmark-circle" size={22} color={primaryColor} />
                    )}
                  </View>
                </Pressable>
              )}
              ItemSeparatorComponent={() => (
                <View style={[styles.separator, { backgroundColor: `${textColor}10` }]} />
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  reciterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 64,
  },
  reciterInfo: {
    flex: 1,
    gap: 2,
  },
  reciterName: {
    fontSize: 16,
    fontWeight: '600',
  },
  reciterNameAr: {
    fontSize: 14,
    fontWeight: '400',
  },
  reciterMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reciterStyle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  separator: {
    height: 1,
    marginHorizontal: 20,
  },
});
