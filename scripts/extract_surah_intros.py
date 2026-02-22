#!/usr/bin/env python3
"""
Extract surah introductions from Elmalılı tefsir
"""

import json
import re

# Surah names for matching
SURAH_NAMES_TR = {
    1: "FATİHA", 2: "BAKARA", 3: "AL-İ İMRAN", 4: "NİSA", 5: "MAİDE",
    6: "EN'AM", 7: "A'RAF", 8: "ENFAL", 9: "TEVBE", 10: "YUNUS",
    11: "HUD", 12: "YUSUF", 13: "RA'D", 14: "İBRAHİM", 15: "HİCR",
    16: "NAHL", 17: "İSRA", 18: "KEHF", 19: "MERYEM", 20: "TAHA",
    21: "ENBİYA", 22: "HAC", 23: "MÜ'MİNUN", 24: "NUR", 25: "FURKAN",
    26: "ŞUARA", 27: "NEML", 28: "KASAS", 29: "ANKEBUT", 30: "RUM",
    31: "LOKMAN", 32: "SECDE", 33: "AHZAB", 34: "SEBE", 35: "FATIR",
    36: "YASİN", 37: "SAFFAT", 38: "SAD", 39: "ZÜMER", 40: "MÜ'MİN",
    41: "FUSSİLET", 42: "ŞURA", 43: "ZUHRUF", 44: "DUHAN", 45: "CASİYE",
    46: "AHKAF", 47: "MUHAMMED", 48: "FETİH", 49: "HUCURAT", 50: "KAF",
    51: "ZARİYAT", 52: "TUR", 53: "NECM", 54: "KAMER", 55: "RAHMAN",
    56: "VAKIA", 57: "HADİD", 58: "MÜCADELE", 59: "HAŞR", 60: "MÜMTEHİNE",
    61: "SAF", 62: "CUMA", 63: "MÜNAFİKUN", 64: "TEGABÜN", 65: "TALAK",
    66: "TAHRİM", 67: "MÜLK", 68: "KALEM", 69: "HAKKA", 70: "MEARİC",
    71: "NUH", 72: "CİN", 73: "MÜZZEMMİL", 74: "MÜDDESSİR", 75: "KIYAME",
    76: "İNSAN", 77: "MÜRSELAT", 78: "NEBE", 79: "NAZİAT", 80: "ABESE",
    81: "TEKVİR", 82: "İNFİTAR", 83: "MUTAFFİFİN", 84: "İNŞİKAK", 85: "BÜRUC",
    86: "TARIK", 87: "A'LA", 88: "GAŞİYE", 89: "FECR", 90: "BELED",
    91: "ŞEMS", 92: "LEYL", 93: "DUHA", 94: "İNŞİRAH", 95: "TİN",
    96: "ALAK", 97: "KADR", 98: "BEYYİNE", 99: "ZİLZAL", 100: "ADİYAT",
    101: "KARİA", 102: "TEKASÜR", 103: "ASR", 104: "HÜMEZE", 105: "FİL",
    106: "KUREYŞ", 107: "MAUN", 108: "KEVSER", 109: "KAFİRUN", 110: "NASR",
    111: "TEBBET", 112: "İHLAS", 113: "FELAK", 114: "NAS"
}

def extract_intro(tefsir_text: str, surah_id: int) -> str:
    """Extract surah introduction from tefsir text"""

    # Look for the surah header pattern
    # Usually: "SURE_NAME SURESİ: Mekki/Medeni ve X ayettir"

    # Clean text first
    text = tefsir_text.strip()

    # Find the header line with revelation info
    header_pattern = r'(?:SURES[İI]|Sure[sS]i)[\s:]*(?:Mekk[iİ]|Meden[iİ]).*?(?:ayet|âyet)'
    match = re.search(header_pattern, text[:500], re.IGNORECASE)

    if match:
        header_end = match.end()
        # Get the header line
        header_start = text.rfind('\n', 0, match.start())
        if header_start == -1:
            header_start = 0
        header_line = text[header_start:header_end].strip()

        # Clean up OCR artifacts
        header_line = re.sub(r'[^\w\s:,İıŞşĞğÜüÖöÇç\'-]', '', header_line)
        header_line = re.sub(r'\s+', ' ', header_line)

        return header_line

    # Fallback: try to get first meaningful line
    lines = text.split('\n')
    for line in lines[:10]:
        line = line.strip()
        if len(line) > 20 and ('SURE' in line.upper() or 'ayet' in line.lower()):
            return line[:200]

    return ""

def main():
    print("Extracting surah introductions from Elmalılı tefsir...")

    # Load tefsir
    with open('src/data/quran/elmalili_tefsir.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    introductions = {}

    for surah_id in range(1, 115):
        surah_data = data['surahs'].get(str(surah_id))
        if not surah_data:
            continue

        tefsir = surah_data.get('tefsir', '')
        intro = extract_intro(tefsir, surah_id)

        if intro:
            introductions[str(surah_id)] = {
                "text": intro,
                "source": "Elmalılı Muhammed Hamdi Yazır - Hak Dini Kur'an Dili"
            }

    print(f"Extracted {len(introductions)} introductions")

    # Show samples
    for sid in ['1', '2', '36', '114']:
        if sid in introductions:
            print(f"\nSurah {sid}: {introductions[sid]['text'][:100]}...")

    # Save
    output = {
        "metadata": {
            "source": "Elmalılı Muhammed Hamdi Yazır - Hak Dini Kur'an Dili (Sadeleştirilmiş)",
            "type": "surah_introductions",
            "language": "Turkish"
        },
        "surahs": introductions
    }

    with open('src/data/quran/surah_introductions.json', 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"\nSaved to src/data/quran/surah_introductions.json")

if __name__ == "__main__":
    main()
