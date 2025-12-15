import { TouchEvent, useRef } from 'react';
import { Direction } from '../types';

interface SwipeConfig {
  onSwipe: (direction: Direction) => void;
  threshold?: number;
}

export const useSwipe = ({ onSwipe, threshold = 50 }: SwipeConfig) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (!touchStartRef.current) return;

    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
    };

    const deltaX = touchEnd.x - touchStartRef.current.x;
    const deltaY = touchEnd.y - touchStartRef.current.y;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal
      if (Math.abs(deltaX) > threshold) {
        onSwipe(deltaX > 0 ? Direction.RIGHT : Direction.LEFT);
      }
    } else {
      // Vertical
      if (Math.abs(deltaY) > threshold) {
        onSwipe(deltaY > 0 ? Direction.DOWN : Direction.UP);
      }
    }

    touchStartRef.current = null;
  };

  return { onTouchStart, onTouchEnd };
};