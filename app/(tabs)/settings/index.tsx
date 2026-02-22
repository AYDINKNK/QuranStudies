import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../../src/hooks";
import { spacing } from "../../../src/theme";
import { useSettingsStore } from "../../../src/stores/settingsStore";
import { ARABIC_FONTS, type ArabicFontFamily } from "../../../src/theme/typography";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface SettingsRowProps {
  title: string;
  subtitle?: string;
  value?: string;
  icon: IconName;
  iconColor?: string;
  iconBgColor?: string;
  showChevron?: boolean;
  showSwitch?: boolean;
  switchValue?: boolean;
  onPress?: () => void;
  onSwitchChange?: (value: boolean) => void;
  isLast?: boolean;
}

function SettingsRow({
  title,
  subtitle,
  value,
  icon,
  iconColor,
  iconBgColor,
  showChevron = true,
  showSwitch = false,
  switchValue = false,
  onPress,
  onSwitchChange,
  isLast = false,
}: SettingsRowProps) {
  const { colors } = useAppTheme();

  const content = (
    <View
      style={[
        styles.settingsRow,
        !isLast && { borderBottomColor: colors.divider, borderBottomWidth: 1 },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: iconBgColor || colors.primaryLight },
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={iconColor || colors.primary}
        />
      </View>

      <View style={styles.settingsContent}>
        <View style={styles.settingsTextContainer}>
          <Text style={[styles.settingsTitle, { color: colors.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text
              style={[styles.settingsSubtitle, { color: colors.textTertiary }]}
            >
              {subtitle}
            </Text>
          )}
        </View>

        <View style={styles.settingsRowRight}>
          {value && (
            <Text style={[styles.settingsValue, { color: colors.textSecondary }]}>
              {value}
            </Text>
          )}
          {showSwitch && (
            <Switch
              value={switchValue}
              onValueChange={onSwitchChange}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={switchValue ? colors.primary : colors.textTertiary}
            />
          )}
          {showChevron && !showSwitch && (
            <View
              style={[
                styles.chevronContainer,
                { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.textTertiary}
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => pressed && styles.settingsRowPressed}
        accessibilityRole="button"
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
        {title}
      </Text>
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: colors.cardBackground,
            borderColor: colors.cardBorder,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

// Reusable slider-like control with +/- buttons
function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onDecrease,
  onIncrease,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const { colors } = useAppTheme();
  const fillPercent = ((value - min) / (max - min)) * 100;

  return (
    <View style={styles.sliderRow}>
      <Text style={[styles.sliderLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.sliderControls}>
        <Pressable
          onPress={onDecrease}
          style={({ pressed }) => [
            styles.fontSizeButton,
            { backgroundColor: colors.primaryLight },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons name="remove" size={18} color={colors.primary} />
        </Pressable>
        <View style={styles.fontSizeTrack}>
          <View
            style={[
              styles.fontSizeFill,
              { backgroundColor: colors.primary, width: `${fillPercent}%` },
            ]}
          />
        </View>
        <Pressable
          onPress={onIncrease}
          style={({ pressed }) => [
            styles.fontSizeButton,
            { backgroundColor: colors.primaryLight },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons name="add" size={18} color={colors.primary} />
        </Pressable>
        <Text style={[styles.fontSizeValue, { color: colors.text }]}>
          {Number.isInteger(value) ? value : value.toFixed(1)}{unit || ""}
        </Text>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { colors, isDark, isSepia } = useAppTheme();
  const themeSetting = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const arabicFont = useSettingsStore((s) => s.arabicFont);
  const setArabicFont = useSettingsStore((s) => s.setArabicFont);
  const arabicFontSize = useSettingsStore((s) => s.arabicFontSize);
  const setArabicFontSize = useSettingsStore((s) => s.setArabicFontSize);
  const commentaryFontSize = useSettingsStore((s) => s.commentaryFontSize);
  const setCommentaryFontSize = useSettingsStore((s) => s.setCommentaryFontSize);
  const commentaryLineHeight = useSettingsStore((s) => s.commentaryLineHeight);
  const setCommentaryLineHeight = useSettingsStore((s) => s.setCommentaryLineHeight);
  const paragraphSpacing = useSettingsStore((s) => s.paragraphSpacing);
  const setParagraphSpacing = useSettingsStore((s) => s.setParagraphSpacing);
  const readingMaxWidth = useSettingsStore((s) => s.readingMaxWidth);
  const setReadingMaxWidth = useSettingsStore((s) => s.setReadingMaxWidth);

  const themeLabel = themeSetting === "system"
    ? (isDark ? "Sistem (Karanlık)" : "Sistem (Aydınlık)")
    : themeSetting === "dark" ? "Karanlık"
    : themeSetting === "sepia" ? "Sepya"
    : "Aydınlık";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Tercihleriniz
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>Ayarlar</Text>
        </View>
        <View
          style={[
            styles.profileAvatar,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <Ionicons name="person" size={24} color={colors.primary} />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme Section */}
        <Section title="TEMA">
          <View style={styles.themeContainer}>
            {([
              { key: "light" as const, label: "Aydınlık", icon: "sunny-outline" as const, color: "#F59E0B", previewBg: "#FAFBFC", previewText: "#111827" },
              { key: "sepia" as const, label: "Sepya", icon: "book-outline" as const, color: "#B45309", previewBg: "#F8F1E4", previewText: "#2D2A24" },
              { key: "dark" as const, label: "Karanlık", icon: "moon-outline" as const, color: "#8B5CF6", previewBg: "#0F172A", previewText: "#F9FAFB" },
              { key: "system" as const, label: "Sistem", icon: "phone-portrait-outline" as const, color: "#6366F1", previewBg: isDark ? "#0F172A" : "#FAFBFC", previewText: isDark ? "#F9FAFB" : "#111827" },
            ]).map((t) => {
              const isActive = themeSetting === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTheme(t.key)}
                  style={({ pressed }) => [
                    styles.themeOption,
                    {
                      backgroundColor: isActive ? colors.primaryLight : colors.backgroundSecondary,
                      borderColor: isActive ? colors.primary : "transparent",
                      borderWidth: isActive ? 2 : 1,
                    },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <View style={[styles.themePreviewStrip, { backgroundColor: t.previewBg }]}>
                    <View style={[styles.themePreviewLine, { backgroundColor: t.previewText, opacity: 0.6 }]} />
                    <View style={[styles.themePreviewLine, { backgroundColor: t.previewText, opacity: 0.3, width: "60%" }]} />
                  </View>
                  <Ionicons name={t.icon} size={18} color={isActive ? colors.primary : t.color} style={{ marginTop: 6 }} />
                  <Text style={[styles.themeLabel, { color: isActive ? colors.primary : colors.text }]}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        {/* Arabic Font Section */}
        <Section title="ARAPÇA YAZI TİPİ">
          {ARABIC_FONTS.map((font, index) => {
            const isSelected = arabicFont === font.id;
            return (
              <Pressable
                key={font.id}
                onPress={() => setArabicFont(font.id)}
                style={({ pressed }) => pressed && styles.settingsRowPressed}
              >
                <View
                  style={[
                    styles.fontRow,
                    index < ARABIC_FONTS.length - 1 && { borderBottomColor: colors.divider, borderBottomWidth: 1 },
                  ]}
                >
                  <View style={styles.fontRowLeft}>
                    <View style={[styles.iconContainer, { backgroundColor: "rgba(59, 130, 246, 0.12)" }]}>
                      <Ionicons name="text-outline" size={18} color="#3B82F6" />
                    </View>
                    <View style={styles.fontInfo}>
                      <Text style={[styles.settingsTitle, { color: colors.text }]}>
                        {font.name}
                      </Text>
                      <Text style={[styles.settingsSubtitle, { color: colors.textTertiary }]}>
                        {font.description}
                      </Text>
                      <Text
                        style={{
                          fontFamily: font.id === "System" ? undefined : font.id,
                          fontSize: 22,
                          color: colors.text,
                          marginTop: 6,
                          textAlign: "right",
                          writingDirection: "rtl",
                        }}
                      >
                        {"\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0640\u0670\u0646\u0650"}
                      </Text>
                    </View>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </Section>

        {/* Arabic Font Size Section */}
        <Section title="ARAPÇA YAZI BOYUTU">
          <View style={styles.fontSizeContainer}>
            <View style={styles.fontSizeControls}>
              <Pressable
                onPress={() => setArabicFontSize(Math.max(18, arabicFontSize - 2))}
                style={({ pressed }) => [
                  styles.fontSizeButton,
                  { backgroundColor: colors.primaryLight },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons name="remove" size={20} color={colors.primary} />
              </Pressable>
              <View style={styles.fontSizeTrack}>
                <View
                  style={[
                    styles.fontSizeFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${((arabicFontSize - 18) / (48 - 18)) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Pressable
                onPress={() => setArabicFontSize(Math.min(48, arabicFontSize + 2))}
                style={({ pressed }) => [
                  styles.fontSizeButton,
                  { backgroundColor: colors.primaryLight },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons name="add" size={20} color={colors.primary} />
              </Pressable>
              <Text style={[styles.fontSizeValue, { color: colors.text }]}>
                {arabicFontSize}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: arabicFont === "System" ? undefined : arabicFont,
                fontSize: arabicFontSize,
                lineHeight: arabicFontSize * 2.2,
                color: colors.text,
                textAlign: "center",
                marginTop: spacing.md,
                writingDirection: "rtl",
              }}
            >
              {"\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0640\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650"}
            </Text>
          </View>
        </Section>

        {/* Reading Comfort Settings */}
        <Section title="OKUMA AYARLARI">
          <View style={styles.fontSizeContainer}>
            <SliderControl
              label="Tefsir Yazı Boyutu"
              value={commentaryFontSize}
              min={14}
              max={26}
              step={1}
              onDecrease={() => setCommentaryFontSize(Math.max(14, commentaryFontSize - 1))}
              onIncrease={() => setCommentaryFontSize(Math.min(26, commentaryFontSize + 1))}
            />
            <SliderControl
              label="Satır Aralığı"
              value={commentaryLineHeight}
              min={1.5}
              max={2.2}
              step={0.1}
              onDecrease={() => setCommentaryLineHeight(Math.max(1.5, Math.round((commentaryLineHeight - 0.1) * 10) / 10))}
              onIncrease={() => setCommentaryLineHeight(Math.min(2.2, Math.round((commentaryLineHeight + 0.1) * 10) / 10))}
            />
            <SliderControl
              label="Paragraf Boşluğu"
              value={paragraphSpacing}
              min={8}
              max={32}
              step={4}
              unit="px"
              onDecrease={() => setParagraphSpacing(Math.max(8, paragraphSpacing - 4))}
              onIncrease={() => setParagraphSpacing(Math.min(32, paragraphSpacing + 4))}
            />
            <SliderControl
              label="Sütun Genişliği"
              value={readingMaxWidth}
              min={500}
              max={1200}
              step={40}
              unit="px"
              onDecrease={() => setReadingMaxWidth(Math.max(500, readingMaxWidth - 40))}
              onIncrease={() => setReadingMaxWidth(Math.min(1200, readingMaxWidth + 40))}
            />
            {/* Preview */}
            <View style={[styles.readingPreview, { borderColor: colors.border }]}>
              <Text style={[styles.readingPreviewLabel, { color: colors.textTertiary }]}>
                Önizleme
              </Text>
              <Text
                style={{
                  fontSize: commentaryFontSize,
                  lineHeight: Math.round(commentaryFontSize * commentaryLineHeight),
                  color: colors.textSecondary,
                  textAlign: "justify",
                }}
              >
                Bu ayetin tefsirinde alimler şöyle demişlerdir: İnsanlar arasında hak ile hükmetmek, adaletin en temel ilkesidir.
              </Text>
            </View>
          </View>
        </Section>

        {/* Language Section */}
        <Section title="DİL">
          <SettingsRow
            title="Birincil Dil"
            subtitle="Meal ve arayüz dili"
            value="Türkçe"
            icon="flag-outline"
            iconBgColor="rgba(239, 68, 68, 0.12)"
            iconColor="#EF4444"
          />
          <SettingsRow
            title="İkincil Dil"
            subtitle="Alternatif çeviri"
            value="İngilizce"
            icon="earth-outline"
            iconBgColor="rgba(34, 197, 94, 0.12)"
            iconColor="#22C55E"
            isLast
          />
        </Section>

        {/* Audio Section */}
        <Section title="SES">
          <SettingsRow
            title="Kari Seçimi"
            subtitle="Tilavet okuyucusu"
            value="Mishari"
            icon="mic-outline"
            iconBgColor={colors.primaryLight}
            iconColor={colors.primary}
          />
          <SettingsRow
            title="Oynatma Hızı"
            subtitle="Ses hızını ayarla"
            value="1.0x"
            icon="speedometer-outline"
            iconBgColor="rgba(251, 191, 36, 0.12)"
            iconColor="#FBBF24"
          />
          <SettingsRow
            title="Tekrar Modu"
            subtitle="Ayet tekrarı"
            value="Kapalı"
            icon="repeat-outline"
            iconBgColor="rgba(236, 72, 153, 0.12)"
            iconColor="#EC4899"
          />
          <SettingsRow
            title="Otomatik İlerleme"
            subtitle="Sonraki ayete geç"
            icon="play-forward-outline"
            iconBgColor="rgba(16, 185, 129, 0.12)"
            iconColor="#10B981"
            showChevron={false}
            showSwitch
            switchValue={true}
            isLast
          />
        </Section>

        {/* Downloads Section */}
        <Section title="İNDİRMELER">
          <SettingsRow
            title="İndirilen İçerik"
            subtitle="Çevrimdışı kullanım"
            value="0 / 30 Cüz"
            icon="cloud-download-outline"
            iconBgColor="rgba(99, 102, 241, 0.12)"
            iconColor="#6366F1"
            showChevron={false}
          />
          <SettingsRow
            title="Kullanılan Alan"
            subtitle="Depolama durumu"
            value="0 MB"
            icon="pie-chart-outline"
            iconBgColor="rgba(244, 63, 94, 0.12)"
            iconColor="#F43F5E"
            showChevron={false}
            isLast
          />
        </Section>

        {/* About Section */}
        <Section title="HAKKINDA">
          <SettingsRow
            title="Sürüm"
            subtitle="Güncel versiyon"
            value="1.0.0"
            icon="code-slash-outline"
            iconBgColor="rgba(20, 184, 166, 0.12)"
            iconColor="#14B8A6"
            showChevron={false}
          />
          <SettingsRow
            title="Geri Bildirim"
            subtitle="Öneri ve şikayet"
            icon="chatbubble-outline"
            iconBgColor="rgba(249, 115, 22, 0.12)"
            iconColor="#F97316"
          />
          <SettingsRow
            title="Gizlilik Politikası"
            subtitle="Veri kullanımı"
            icon="shield-checkmark-outline"
            iconBgColor="rgba(34, 197, 94, 0.12)"
            iconColor="#22C55E"
            isLast
          />
        </Section>

        {/* Footer */}
        <View style={styles.footer}>
          <View
            style={[
              styles.footerIcon,
              { backgroundColor: colors.primaryLight },
            ]}
          >
            <Ionicons name="book" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.footerTitle, { color: colors.text }]}>
            Next Linear Quran
          </Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Kur'an okuma ve öğrenme uygulaması
          </Text>
          <Text style={[styles.footerVersion, { color: colors.textTertiary }]}>
            v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
  },
  sectionContainer: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 68,
  },
  settingsRowPressed: {
    opacity: 0.7,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  settingsContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingsTextContainer: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  settingsSubtitle: {
    fontSize: 13,
    fontWeight: "400",
  },
  settingsRowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  settingsValue: {
    fontSize: 14,
    fontWeight: "500",
  },
  chevronContainer: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fontRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 80,
  },
  fontRowLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
  },
  fontInfo: {
    flex: 1,
  },
  fontSizeContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  fontSizeControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fontSizeButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  fontSizeTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(128, 128, 128, 0.15)",
    borderRadius: 3,
    overflow: "hidden",
  },
  fontSizeFill: {
    height: "100%",
    borderRadius: 3,
  },
  fontSizeValue: {
    fontSize: 16,
    fontWeight: "700",
    minWidth: 30,
    textAlign: "center",
  },
  themeContainer: {
    flexDirection: "row",
    padding: 12,
    gap: 8,
  },
  themeOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    overflow: "hidden",
  },
  themePreviewStrip: {
    width: "100%",
    height: 32,
    borderRadius: 8,
    padding: 6,
    justifyContent: "center",
    gap: 4,
  },
  themePreviewLine: {
    height: 3,
    borderRadius: 2,
    width: "80%",
  },
  themeLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  sliderRow: {
    marginBottom: 16,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  sliderControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  readingPreview: {
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  readingPreviewLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing["2xl"],
    marginTop: spacing.lg,
  },
  footerIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "400",
    marginTop: 4,
  },
  footerVersion: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: spacing.sm,
  },
});
