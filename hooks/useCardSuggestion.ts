import { useState, useEffect, useCallback } from 'react';
import { DeckCard, Challenge } from '../types';
import { suggestNextCard } from '../services/cardLibraryManager';
import { debounce } from '../utils/debounce';

/**
 * Hook for debounced card suggestions
 * @param deck - Current deck of cards
 * @param challenge - Current challenge
 * @param enabled - Whether suggestions are enabled
 * @returns Suggestion state and loading state
 */
export function useCardSuggestion(
  deck: DeckCard[],
  challenge: Challenge | null,
  enabled: boolean = true
) {
  const [suggestion, setSuggestion] = useState<{ title: string; reason: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Debounced suggestion fetcher
  const fetchSuggestion = useCallback(
    debounce(async (currentDeck: DeckCard[], currentChallenge: Challenge) => {
      if (!enabled || currentDeck.length === 0) {
        setSuggestion(null);
        return;
      }

      setIsLoading(true);
      try {
        const suggestedCard = await suggestNextCard(currentDeck, currentChallenge);
        setSuggestion({
          title: suggestedCard.title,
          reason: `This card complements your current deck`
        });
      } catch (error) {
        console.error('Failed to get card suggestion:', error);
        setSuggestion(null);
      } finally {
        setIsLoading(false);
      }
    }, 1000), // Debounce for 1 second
    [enabled]
  );

  useEffect(() => {
    if (challenge && deck.length > 0 && enabled) {
      fetchSuggestion(deck, challenge);
    } else {
      setSuggestion(null);
    }
  }, [deck.length, challenge?.id, enabled]); // Only trigger on deck length or challenge change

  return { suggestion, isLoading };
}
