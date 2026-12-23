import { nextTick, onBeforeUnmount, Ref, watch } from 'vue';

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

export function useFocusTrap(
  container: Ref<HTMLElement | null>,
  isActive: () => boolean,
  onEscape?: () => void
) {
  let previouslyFocused: HTMLElement | null = null;

  const getFocusable = () => {
    if (!container.value) return [];
    return Array.from(container.value.querySelectorAll<HTMLElement>(focusableSelector))
      .filter(el => el.getClientRects().length > 0);
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (!isActive()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      onEscape?.();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = getFocusable();
    if (focusable.length === 0) {
      event.preventDefault();
      container.value?.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;

    if (event.shiftKey && (current === first || current === container.value)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  };

  document.addEventListener('keydown', handleKeydown);

  watch(isActive, async (active, wasActive) => {
    if (active) {
      previouslyFocused = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
      await nextTick();
      const focusable = getFocusable();
      (focusable[0] ?? container.value)?.focus();
    } else if (wasActive && previouslyFocused && document.contains(previouslyFocused)) {
      previouslyFocused.focus();
      previouslyFocused = null;
    }
  }, { immediate: true, flush: 'post' });

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeydown);
    if (previouslyFocused && document.contains(previouslyFocused)) {
      previouslyFocused.focus();
    }
  });
}
