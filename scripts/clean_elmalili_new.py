#!/usr/bin/env python3
"""
Clean the new Elmalili tefsir data from Archive.org
"""

import json
import re

def clean_tefsir(text: str) -> str:
    """Clean tefsir text by removing PDF metadata and artifacts"""

    # Remove PDF metadata header (up to "FATİHA SURESİ" or similar)
    # Find where actual content starts
    surah_start_patterns = [
        r'(?:FAT[İI]HA|BAKARA|AL[İI]-?[İI]MRAN|N[İI]SA|MA[İI]DE|EN.AM|A.RAF|ENFAL|TEVBE|YUNUS)',
        r'SURES[İI]',
    ]

    # Try to find where the actual surah content starts
    for pattern in surah_start_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            # Keep from a bit before the match
            start = max(0, match.start() - 50)
            # Find newline before
            newline = text.rfind('\n', 0, match.start())
            if newline > start:
                start = newline
            text = text[start:]
            break

    # Remove common PDF artifacts
    artifacts = [
        r'Sayfa\s*\d*',  # Page markers
        r'Sh:\d+',  # Page numbers
        r'Sayfa\d+',
        r'PDF\'ler sure sure verilmi.*?eksiktir\.\)',  # PDF notes
        r'Elmal[ıi]l[ıi] Hamdi Yaz[ıi]r.*?Orijinal\)',  # Header
        r'NOT:.*?eksiktir\.',  # Notes
        r'\d+\.\s*cilt:.*?S[:\.].*?\d+',  # Volume references
        r'M[şs]\s*[şı]l\s*sh nda.*?[şı]i[şı]le!',  # OCR garbage
    ]

    for pattern in artifacts:
        text = re.sub(pattern, '', text, flags=re.DOTALL | re.IGNORECASE)

    # Fix Turkish character encoding issues from OCR
    replacements = {
        'ı': 'ı', 'İ': 'İ',
        'ş': 'ş', 'Ş': 'Ş',
        'ğ': 'ğ', 'Ğ': 'Ğ',
        'ü': 'ü', 'Ü': 'Ü',
        'ö': 'ö', 'Ö': 'Ö',
        'ç': 'ç', 'Ç': 'Ç',
        '�': '',  # Remove replacement characters
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    # Clean up whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' {2,}', ' ', text)
    text = re.sub(r'^\s+', '', text, flags=re.MULTILINE)

    return text.strip()

def main():
    print("Cleaning new Elmalılı tefsir data...")

    # Load the new data
    with open('src/data/quran/elmalili_tefsir_new.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    print(f"Loaded {len(data['surahs'])} surahs")

    # Clean each surah
    for surah_id, surah_data in data['surahs'].items():
        original = surah_data['tefsir']
        cleaned = clean_tefsir(original)
        surah_data['tefsir'] = cleaned

        # Show progress for first surah
        if surah_id == '1':
            print(f"\nSurah 1 before: {len(original)} chars")
            print(f"Surah 1 after: {len(cleaned)} chars")
            print(f"\nCleaned sample:\n{cleaned[:500]}...")

    # Update metadata
    data['metadata']['cleaned'] = True
    data['metadata']['cleaning_note'] = "PDF artifacts and OCR errors cleaned"

    # Check Arabic content after cleaning
    import re
    arabic_pattern = re.compile(r'[\u0600-\u06FF]+')
    total_arabic = 0
    for surah_data in data['surahs'].values():
        matches = arabic_pattern.findall(surah_data['tefsir'])
        total_arabic += len(matches)

    print(f"\nArabic words after cleaning: {total_arabic}")

    # Save cleaned data
    output_path = 'src/data/quran/elmalili_tefsir_new.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Saved cleaned data to {output_path}")

    # Also backup current and replace
    print("\nReplacing old Elmalılı tefsir with new one...")

    # Backup current
    try:
        with open('src/data/quran/elmalili_tefsir.json', 'r', encoding='utf-8') as f:
            old_data = json.load(f)
        with open('src/data/quran/elmalili_tefsir_old_backup.json', 'w', encoding='utf-8') as f:
            json.dump(old_data, f, ensure_ascii=False, indent=2)
        print("Backed up old data to elmalili_tefsir_old_backup.json")
    except Exception as e:
        print(f"Could not backup old data: {e}")

    # Replace with new
    with open('src/data/quran/elmalili_tefsir.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print("Replaced elmalili_tefsir.json with new data")

if __name__ == "__main__":
    main()
