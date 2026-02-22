#!/usr/bin/env python3
"""
Clean Elmalili tefsir - remove empty Arabic placeholders
"""

import json
import re

def clean_text(text: str) -> str:
    """Remove empty Arabic placeholders and clean up text"""
    # Remove patterns like " " (empty quotes with spaces)
    text = re.sub(r'" "', '', text)

    # Remove empty quotes ""
    text = re.sub(r'""', '', text)

    # Remove double spaces created by removal
    text = re.sub(r'  +', ' ', text)

    # Remove orphaned quotes around nothing
    text = re.sub(r'"\s*"', '', text)

    # Clean up patterns like "nin si ile" -> "nin ... ile"
    text = re.sub(r'(\w+)\s+si\s+ile', r'\1 ile', text)

    # Clean up multiple newlines
    text = re.sub(r'\n\n\n+', '\n\n', text)

    return text.strip()

def main():
    print("Cleaning Elmalili tefsir...")

    # Load current file
    with open('src/data/quran/elmalili_tefsir.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Clean each surah
    cleaned_count = 0
    for surah_id, surah_data in data['surahs'].items():
        original = surah_data['tefsir']
        cleaned = clean_text(original)

        if original != cleaned:
            cleaned_count += 1
            surah_data['tefsir'] = cleaned

    # Update metadata
    data['metadata']['cleaned'] = True
    data['metadata']['cleaning_note'] = "Empty Arabic placeholders removed. Original Arabic text was lost during initial scraping."

    # Save cleaned file
    with open('src/data/quran/elmalili_tefsir.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Cleaned {cleaned_count} surahs")
    print("Saved to src/data/quran/elmalili_tefsir.json")

if __name__ == "__main__":
    main()
