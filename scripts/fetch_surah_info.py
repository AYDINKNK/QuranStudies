#!/usr/bin/env python3
"""
Fetch surah introductions from quran.com API
"""

import json
import time
import urllib.request
import urllib.error

def fetch_surah_info(surah_id: int) -> dict:
    """Fetch surah info from quran.com API"""
    url = f"https://api.quran.com/api/v4/chapters/{surah_id}/info?language=en"

    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode('utf-8'))
            return data.get('chapter_info', {})
    except Exception as e:
        print(f"Error fetching surah {surah_id}: {e}")
        return {}

def main():
    print("Fetching surah introductions from quran.com API...")

    surah_intros = {
        "metadata": {
            "source": "quran.com API",
            "author": "Sayyid Abul Ala Maududi - Tafhim al-Qur'an",
            "language": "English",
            "type": "surah_introductions"
        },
        "surahs": {}
    }

    for surah_id in range(1, 115):
        print(f"Fetching surah {surah_id}/114...")
        info = fetch_surah_info(surah_id)

        if info:
            surah_intros["surahs"][str(surah_id)] = {
                "short_text": info.get("short_text", ""),
                "text": info.get("text", ""),
                "source": info.get("source", "")
            }

        time.sleep(0.2)  # Rate limiting

    # Save to file
    output_path = "src/data/quran/surah_introductions.json"
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(surah_intros, f, ensure_ascii=False, indent=2)

    print(f"\nSaved {len(surah_intros['surahs'])} surah introductions to {output_path}")

if __name__ == "__main__":
    main()
