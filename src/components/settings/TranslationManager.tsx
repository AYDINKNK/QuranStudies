/**
 * TranslationManager - Download and manage additional Quran translations
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  TranslationResource,
  getTranslationStatus,
  downloadTranslation,
  removeTranslation,
  getTranslationStorageUsed,
} from "../../services/translationService";

interface TranslationManagerProps {
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  onClose?: () => void;
}

export function TranslationManager({
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  onClose,
}: TranslationManagerProps) {
  const [translations, setTranslations] = useState<TranslationResource[]>([]);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [storageUsed, setStorageUsed] = useState(0);

  const loadTranslations = useCallback(async () => {
    const status = await getTranslationStatus();
    setTranslations(status);
    const storage = await getTranslationStorageUsed();
    setStorageUsed(storage);
  }, []);

  useEffect(() => {
    loadTranslations();
  }, [loadTranslations]);

  const handleDownload = useCallback(
    async (slug: string) => {
      setDownloading(slug);
      setDownloadProgress(0);

      const success = await downloadTranslation(slug, (surah, total) => {
        setDownloadProgress(Math.round((surah / total) * 100));
      });

      setDownloading(null);
      setDownloadProgress(0);

      if (success) {
        loadTranslations();
      } else {
        const message = "Ceviri indirilirken bir hata olustu. Lutfen internet baglantinizi kontrol edin.";
        if (Platform.OS === "web") {
          alert(message);
        } else {
          Alert.alert("Hata", message);
        }
      }
    },
    [loadTranslations]
  );

  const handleRemove = useCallback(
    async (slug: string, name: string) => {
      const doRemove = async () => {
        await removeTranslation(slug);
        loadTranslations();
      };

      if (Platform.OS === "web") {
        if (confirm(`"${name}" cevirisini silmek istediginizden emin misiniz?`)) {
          await doRemove();
        }
      } else {
        Alert.alert(
          "Ceviriyi Sil",
          `"${name}" cevirisini silmek istediginizden emin misiniz?`,
          [
            { text: "Iptal", style: "cancel" },
            { text: "Sil", style: "destructive", onPress: doRemove },
          ]
        );
      }
    },
    [loadTranslations]
  );

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Group by language
  const turkishTranslations = translations.filter((t) => t.language === "tr");
  const englishTranslations = translations.filter((t) => t.language === "en");

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>
          Ceviri Yonetimi
        </Text>
        {onClose && (
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={secondaryTextColor} />
          </Pressable>
        )}
      </View>

      {/* Storage Info */}
      <View
        style={[
          styles.storageCard,
          { backgroundColor: cardBackground, borderColor: `${secondaryTextColor}20` },
        ]}
      >
        <Ionicons name="cloud-download-outline" size={20} color={primaryColor} />
        <Text style={[styles.storageText, { color: secondaryTextColor }]}>
          Indirilen ceviriler: {formatBytes(storageUsed)}
        </Text>
      </View>

      {/* Turkish Translations */}
      <Text style={[styles.sectionTitle, { color: secondaryTextColor }]}>
        TURKCE MEALLER
      </Text>
      {turkishTranslations.map((t) => (
        <TranslationCard
          key={t.slug}
          resource={t}
          primaryColor={primaryColor}
          textColor={textColor}
          secondaryTextColor={secondaryTextColor}
          cardBackground={cardBackground}
          isDownloading={downloading === t.slug}
          downloadProgress={downloading === t.slug ? downloadProgress : 0}
          onDownload={() => handleDownload(t.slug)}
          onRemove={() => handleRemove(t.slug, t.name)}
        />
      ))}

      {/* English Translations */}
      <Text style={[styles.sectionTitle, { color: secondaryTextColor, marginTop: 20 }]}>
        INGILIZCE MEALLER
      </Text>
      {englishTranslations.map((t) => (
        <TranslationCard
          key={t.slug}
          resource={t}
          primaryColor={primaryColor}
          textColor={textColor}
          secondaryTextColor={secondaryTextColor}
          cardBackground={cardBackground}
          isDownloading={downloading === t.slug}
          downloadProgress={downloading === t.slug ? downloadProgress : 0}
          onDownload={() => handleDownload(t.slug)}
          onRemove={() => handleRemove(t.slug, t.name)}
        />
      ))}
    </ScrollView>
  );
}

function TranslationCard({
  resource,
  primaryColor,
  textColor,
  secondaryTextColor,
  cardBackground,
  isDownloading,
  downloadProgress,
  onDownload,
  onRemove,
}: {
  resource: TranslationResource;
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  cardBackground: string;
  isDownloading: boolean;
  downloadProgress: number;
  onDownload: () => void;
  onRemove: () => void;
}) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: cardBackground, borderColor: `${secondaryTextColor}15` },
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: textColor }]}>
            {resource.name}
          </Text>
          <Text style={[styles.cardAuthor, { color: secondaryTextColor }]}>
            {resource.author}
          </Text>
        </View>

        <View style={styles.cardAction}>
          {resource.isLocal ? (
            <View style={[styles.badge, { backgroundColor: `${primaryColor}15` }]}>
              <Ionicons name="checkmark-circle" size={16} color={primaryColor} />
              <Text style={[styles.badgeText, { color: primaryColor }]}>
                Yerlesik
              </Text>
            </View>
          ) : resource.isDownloaded ? (
            <Pressable
              onPress={onRemove}
              style={[styles.badge, { backgroundColor: "rgba(239, 68, 68, 0.1)" }]}
            >
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
              <Text style={[styles.badgeText, { color: "#EF4444" }]}>Sil</Text>
            </Pressable>
          ) : isDownloading ? (
            <View style={styles.downloadingContainer}>
              <ActivityIndicator size="small" color={primaryColor} />
              <Text style={[styles.progressText, { color: primaryColor }]}>
                %{downloadProgress}
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={onDownload}
              style={({ pressed }) => [
                styles.downloadButton,
                { backgroundColor: primaryColor },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons name="download-outline" size={16} color="#fff" />
              <Text style={styles.downloadText}>Indir</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Download progress bar */}
      {isDownloading && (
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${downloadProgress}%`, backgroundColor: primaryColor },
            ]}
          />
        </View>
      )}

      {!resource.isLocal && !resource.isDownloaded && !isDownloading && resource.downloadSize && (
        <Text style={[styles.sizeText, { color: secondaryTextColor }]}>
          {resource.downloadSize}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  storageCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  storageText: {
    fontSize: 14,
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  cardAuthor: {
    fontSize: 13,
    fontWeight: "400",
  },
  cardAction: {
    alignItems: "flex-end",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  downloadText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  downloadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressText: {
    fontSize: 13,
    fontWeight: "600",
  },
  progressBar: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "rgba(128,128,128,0.15)",
    marginTop: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 1.5,
  },
  sizeText: {
    fontSize: 11,
    marginTop: 6,
    marginLeft: 2,
  },
});
