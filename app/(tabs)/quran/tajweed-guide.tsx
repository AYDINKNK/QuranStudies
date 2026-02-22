import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { colors, spacing } from "../../../src/theme";
import { Ionicons } from "@expo/vector-icons";
import { TAJWEED_RULES, TAJWEED_COLORS } from "../../../src/components/quran/TajweedText";

interface TajweedRuleDetail {
  id: string;
  nameAr: string;
  nameTr: string;
  color: string;
  definition: string;
  explanation: string;
  letters: string;
  example: string;
  exampleRef: string;
}

const TAJWEED_DETAILS: TajweedRuleDetail[] = [
  {
    id: "ghunnah",
    nameAr: "غُنَّة",
    nameTr: "Ğunne",
    color: TAJWEED_COLORS.ghunnah,
    definition: "Nun (ن) ve mim (م) harflerinin genizden çıkan sesi.",
    explanation:
      "Ğunne, nun ve mim harflerinin şeddeli olduğu durumlarda iki elif miktarı genizden ses çıkarmaktır. Bu ses burun boşluğundan gelir. Şeddeli nun (نّ) ve şeddeli mim (مّ) harflerinde ğunne yapılması vaciptir.",
    letters: "نّ  مّ",
    example: "إِنَّ اللَّهَ غَفُورٌ رَحِيمٌ",
    exampleRef: "Bakara 2:173",
  },
  {
    id: "ikhfa",
    nameAr: "إِخْفَاء",
    nameTr: "İhfa",
    color: TAJWEED_COLORS.ikhfa,
    definition: "Sakin nun veya tenvinin 15 harf öncesinde gizlenmesi.",
    explanation:
      "İhfa, sakin nun (نْ) veya tenvin harflerinden sonra 15 ihfa harfinden biri geldiğinde, nun sesinin izhar ile idğam arasında, ğunne ile birlikte gizlenerek okunmasıdır. İhfa harfleri: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك",
    letters: "ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك",
    example: "مِنْ قَبْلِ",
    exampleRef: "Bakara 2:25",
  },
  {
    id: "idgham",
    nameAr: "إِدْغَام",
    nameTr: "İdğam",
    color: TAJWEED_COLORS.idgham,
    definition: "Sakin nun veya tenvinin sonraki harfe katılması.",
    explanation:
      "İdğam, sakin nun veya tenvinden sonra يَرْمَلُونَ (يرملون) harflerinden biri geldiğinde, nun sesinin sonraki harfe katılarak okunmasıdır. İdğam ikiye ayrılır: Ğunneli idğam (ي ن م و harfleriyle) ve ğunnesiz idğam (ل ر harfleriyle).",
    letters: "ي ر م ل و ن",
    example: "مَنْ يَعْمَلْ",
    exampleRef: "Nisa 4:123",
  },
  {
    id: "iqlab",
    nameAr: "إِقْلَاب",
    nameTr: "İklab",
    color: TAJWEED_COLORS.iqlab,
    definition: "Sakin nun veya tenvinin ba (ب) harfinden önce mime dönüşmesi.",
    explanation:
      "İklab, sakin nun veya tenvinden sonra ba (ب) harfi geldiğinde, nun sesinin mim (م) sesine dönüştürülerek ğunne ile okunmasıdır. Bu kural yalnızca ba harfi için geçerlidir. Mushaf-ı şeriflerde bu durumda nun harfinin üzerine küçük bir mim (۬) işareti konulur.",
    letters: "ب",
    example: "مِنْ بَعْدِ",
    exampleRef: "Bakara 2:27",
  },
  {
    id: "qalqalah",
    nameAr: "قَلْقَلَة",
    nameTr: "Kalkale",
    color: TAJWEED_COLORS.qalqalah,
    definition: "Beş harfin (ق ط ب ج د) sakin durumda titreşimi.",
    explanation:
      "Kalkale, قُطْبُ جَدٍّ (قطبجد) harflerinin sakin olduğunda vurgulu bir şekilde, hafif bir sıçrayışla okunmasıdır. Kalkale iki derecedir: Küçük kalkale (kelimenin ortasında sakin olduğunda) ve büyük kalkale (kelimenin sonunda sakin olduğunda veya vakıf yapıldığında).",
    letters: "ق  ط  ب  ج  د",
    example: "يَخْلُقْ",
    exampleRef: "Nahl 16:17",
  },
  {
    id: "madd",
    nameAr: "مَدّ",
    nameTr: "Med",
    color: TAJWEED_COLORS.madd,
    definition: "Elif (ا), vav (و), ya (ي) harflerinin uzatılması.",
    explanation:
      "Med, elif (ا), vav (و) ve ya (ي) med harflerinin belirli durumlarda uzatılarak okunmasıdır. Tabii med (1 elif = 2 hareke), muttasıl med (4-5 hareke), munfasıl med (4-5 hareke), lazım med (6 hareke) gibi çeşitleri vardır. Hemze veya sükun med harfinden sonra geldiğinde uzatma yapılır.",
    letters: "ا  و  ي",
    example: "قَالَ",
    exampleRef: "Bakara 2:30",
  },
];

export default function TajweedGuideScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const theme = isDark
    ? {
        background: colors.neutral[900],
        cardBackground: colors.neutral[800],
        text: colors.neutral[50],
        textSecondary: colors.neutral[400],
        border: colors.neutral[700],
      }
    : {
        background: colors.neutral[50],
        cardBackground: colors.neutral[0],
        text: colors.neutral[900],
        textSecondary: colors.neutral[600],
        border: colors.neutral[200],
      };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#E53E3E" />
          <Text style={[styles.backText, { color: "#E53E3E" }]}>Geri</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Tecvid Rehberi</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <View style={[styles.introCard, { backgroundColor: theme.cardBackground }]}>
          <View style={styles.introIconRow}>
            <Ionicons name="school-outline" size={28} color="#E53E3E" />
          </View>
          <Text style={[styles.introTitle, { color: theme.text }]}>
            Tecvid Nedir?
          </Text>
          <Text style={[styles.introText, { color: theme.textSecondary }]}>
            Tecvid, Kur'an-ı Kerim'i doğru ve güzel okumak için gerekli kuralları içeren ilimdir.
            Her harfin mahrecinden (çıkış yerinden) doğru şekilde telaffuz edilmesini ve
            harflerin birbirine olan etkilerini inceler. Tecvid kurallarına uyarak okumak,
            Kur'an'ın anlam bütünlüğünü korumak açısından büyük önem taşır.
          </Text>
          <Text style={[styles.introNote, { color: theme.textSecondary }]}>
            Bu uygulamada 6 temel tecvid kuralı renk kodlarıyla gösterilmektedir.
            Aşağıda her kuralın açıklamasını ve örneklerini bulabilirsiniz.
          </Text>
        </View>

        {/* Rule cards */}
        {TAJWEED_DETAILS.map((rule) => (
          <View
            key={rule.id}
            style={[styles.ruleCard, { backgroundColor: theme.cardBackground, borderLeftColor: rule.color }]}
          >
            {/* Header */}
            <View style={styles.ruleHeader}>
              <View style={[styles.ruleDot, { backgroundColor: rule.color }]} />
              <Text style={[styles.ruleNameTr, { color: rule.color }]}>
                {rule.nameTr}
              </Text>
              <Text style={[styles.ruleNameAr, { color: theme.textSecondary }]}>
                {rule.nameAr}
              </Text>
            </View>

            {/* Definition */}
            <Text style={[styles.ruleDefinition, { color: theme.text }]}>
              {rule.definition}
            </Text>

            {/* Explanation */}
            <Text style={[styles.ruleExplanation, { color: theme.textSecondary }]}>
              {rule.explanation}
            </Text>

            {/* Letters */}
            <View style={[styles.lettersBox, { backgroundColor: rule.color + "15", borderColor: rule.color + "40" }]}>
              <Text style={[styles.lettersLabel, { color: rule.color }]}>Harfler</Text>
              <Text style={[styles.lettersText, { color: rule.color }]}>
                {rule.letters}
              </Text>
            </View>

            {/* Example */}
            <View style={[styles.exampleBox, { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }]}>
              <Text style={[styles.exampleLabel, { color: theme.textSecondary }]}>Örnek</Text>
              <Text style={[styles.exampleArabic, { color: rule.color }]}>
                {rule.example}
              </Text>
              <Text style={[styles.exampleRef, { color: theme.textSecondary }]}>
                {rule.exampleRef}
              </Text>
            </View>
          </View>
        ))}

        {/* Footer tip */}
        <View style={[styles.tipCard, { backgroundColor: theme.cardBackground }]}>
          <Ionicons name="information-circle-outline" size={20} color="#E53E3E" />
          <Text style={[styles.tipText, { color: theme.textSecondary }]}>
            Sure okuma ekranında "Tecvid" butonunu aktif ederek ayetlerde renk kodlarını görebilirsiniz.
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
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 70,
  },
  backText: {
    fontSize: 17,
    fontWeight: "500",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  // Intro card
  introCard: {
    borderRadius: 16,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  introIconRow: {
    alignItems: "center",
    marginBottom: spacing.md,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: spacing.md,
  },
  introText: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: "justify",
    marginBottom: spacing.md,
  },
  introNote: {
    fontSize: 13,
    lineHeight: 20,
    fontStyle: "italic",
    textAlign: "center",
  },
  // Rule card
  ruleCard: {
    borderRadius: 14,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  ruleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  ruleDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  ruleNameTr: {
    fontSize: 20,
    fontWeight: "700",
  },
  ruleNameAr: {
    fontSize: 18,
    fontWeight: "500",
  },
  ruleDefinition: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  ruleExplanation: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "justify",
    marginBottom: spacing.md,
  },
  lettersBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: "center",
  },
  lettersLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  lettersText: {
    fontSize: 28,
    fontWeight: "600",
    letterSpacing: 4,
  },
  exampleBox: {
    borderRadius: 10,
    padding: spacing.md,
    alignItems: "center",
  },
  exampleLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  exampleArabic: {
    fontSize: 26,
    fontWeight: "600",
    lineHeight: 44,
    marginBottom: spacing.xs,
  },
  exampleRef: {
    fontSize: 12,
    fontStyle: "italic",
  },
  // Tip
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
});
