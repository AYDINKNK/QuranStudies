import { useRef, useCallback, useEffect, useState } from "react";
import type {
  LayoutChangeEvent,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { useReadingProgressStore } from "../stores/readingProgressStore";
import type { ReadingContext } from "../types/reading";

interface UseVerseTrackingParams {
  context: ReadingContext;
  surahId: number;
  surahName: string;
  tefsirSource?: string;
}

export function useVerseTracking({
  context,
  surahId,
  surahName,
  tefsirSource,
}: UseVerseTrackingParams) {
  const versePositions = useRef<Map<number, number>>(new Map());
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentVerse, setCurrentVerse] = useState<number | null>(null);

  const {
    updateLastPosition,
    startSession,
    updateCurrentVerse,
    endSession,
  } = useReadingProgressStore();

  // Start session on mount
  useEffect(() => {
    startSession(context, surahId, surahName, 1, tefsirSource);
    return () => {
      endSession();
    };
  }, [context, surahId, surahName, tefsirSource]);

  const onVerseLayout = useCallback(
    (verseNumber: number, event: LayoutChangeEvent) => {
      const { y } = event.nativeEvent.layout;
      versePositions.current.set(verseNumber, y);
    },
    []
  );

  const onContentScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const scrollY = event.nativeEvent.contentOffset.y;
      const viewportHeight = event.nativeEvent.layoutMeasurement.height;
      const viewportCenter = scrollY + viewportHeight * 0.3;

      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        // Find the verse closest to the viewport center
        let closestVerse = 1;
        let closestDistance = Infinity;

        versePositions.current.forEach((y, verseNum) => {
          const distance = Math.abs(y - viewportCenter);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestVerse = verseNum;
          }
        });

        setCurrentVerse(closestVerse);
        updateCurrentVerse(closestVerse);
        updateLastPosition(
          context,
          surahId,
          surahName,
          closestVerse,
          scrollY,
          tefsirSource
        );
      }, 500);
    },
    [context, surahId, surahName, tefsirSource, updateLastPosition, updateCurrentVerse]
  );

  return {
    onVerseLayout,
    onContentScroll,
    currentVerse,
  };
}
