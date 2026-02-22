#!/usr/bin/env python3
"""
Fetch missing surahs from Archive.org
"""

import json
import time
import urllib.request
import urllib.error
import re

ITEM_ID = "ElmaliliKuranTefsiri"

# Missing surahs and their possible file names
MISSING_SURAHS = {
    3: ["3 Al-i Imran Suresi", "3 Ali Imran Suresi", "03 Al-i Imran Suresi", "003 Al-i Imran Suresi"],
    6: ["6 Enam Suresi", "6 En'am Suresi", "06 Enam Suresi", "006 Enam Suresi"],
    7: ["7 Araf Suresi", "7 A'raf Suresi", "07 Araf Suresi", "007 Araf Suresi"],
    13: ["13 Rad Suresi", "13 Ra'd Suresi", "013 Rad Suresi"],
    22: ["22 Hac Suresi", "022 Hac Suresi"],
    23: ["23 Muminun Suresi", "23 Mu'minun Suresi", "023 Muminun Suresi"],
    34: ["34 Sebe Suresi", "34 Sebe' Suresi", "034 Sebe Suresi"],
    40: ["40 Mumin Suresi", "40 Mu'min Suresi", "040 Mumin Suresi", "40 Gafir Suresi"],
    72: ["72 Cin Suresi", "072 Cin Suresi"],
    87: ["87 Ala Suresi", "87 A'la Suresi", "087 Ala Suresi"],
    96: ["96 Alak Suresi", "096 Alak Suresi"],
    97: ["97 Kadr Suresi", "097 Kadr Suresi"],
}

SURAH_NAMES = {
    3: "Al-i Imran", 6: "Enam", 7: "Araf", 13: "Rad", 22: "Hac", 23: "Muminun",
    34: "Sebe", 40: "Mumin", 72: "Cin", 87: "Ala", 96: "Alak", 97: "Kadr"
}

def fetch_text(filename: str) -> str:
    """Fetch text file from Archive.org"""
    url = f"https://archive.org/download/{ITEM_ID}/{urllib.request.quote(filename)}_djvu.txt"
    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        with urllib.request.urlopen(req, timeout=30) as response:
            return response.read().decode('utf-8', errors='replace')
    except Exception as e:
        return ""

def clean_text(text: str) -> str:
    """Clean OCR text"""
    # Remove excessive whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' +', ' ', text)
    text = text.replace('�', '')
    return text.strip()

def main():
    print("Fetching missing surahs from Archive.org...")

    # Load current data
    with open('src/data/quran/elmalili_tefsir.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    print(f"Current surahs: {len(data['surahs'])}")

    fetched = 0
    for surah_id, filenames in MISSING_SURAHS.items():
        print(f"\nTrying surah {surah_id}...")

        for filename in filenames:
            text = fetch_text(filename)
            if text and len(text) > 1000:  # Valid content
                cleaned = clean_text(text)
                data['surahs'][str(surah_id)] = {
                    "surah_id": surah_id,
                    "surah_name": SURAH_NAMES[surah_id],
                    "tefsir": cleaned
                }
                print(f"  Found with '{filename}': {len(cleaned)} chars")
                fetched += 1
                break
            time.sleep(0.3)
        else:
            print(f"  Could not find surah {surah_id}")

    print(f"\nFetched {fetched} missing surahs")
    print(f"Total surahs now: {len(data['surahs'])}")

    # Check Arabic
    arabic_pattern = re.compile(r'[\u0600-\u06FF]+')
    total_arabic = 0
    for surah_data in data['surahs'].values():
        matches = arabic_pattern.findall(surah_data['tefsir'])
        total_arabic += len(matches)
    print(f"Total Arabic words: {total_arabic}")

    # Save
    with open('src/data/quran/elmalili_tefsir.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print("Saved updated data")

if __name__ == "__main__":
    main()
