/**
 * Utils tests for lib/utils.ts
 */

import { describe, it, expect } from '@jest/globals';
import { cn } from '@/lib/utils';

describe('cn utility function', () => {
  describe('basic className merging', () => {
    it('should merge multiple className inputs', () => {
      const result = cn('class1', 'class2', 'class3');
      expect(result).toBe('class1 class2 class3');
    });

    it('should handle empty inputs', () => {
      const result = cn();
      expect(result).toBe('');
    });

    it('should handle single input', () => {
      const result = cn('single-class');
      expect(result).toBe('single-class');
    });
  });

  describe('conditional classes with clsx behavior', () => {
    it('should handle boolean true conditions', () => {
      const result = cn('base', true && 'conditional');
      expect(result).toBe('base conditional');
    });

    it('should handle boolean false conditions', () => {
      const result = cn('base', false && 'conditional');
      expect(result).toBe('base');
    });

    it('should handle undefined values', () => {
      const result = cn('base', undefined, 'defined');
      expect(result).toBe('base defined');
    });

    it('should handle null values', () => {
      const result = cn('base', null, 'defined');
      expect(result).toBe('base defined');
    });
  });

  describe('Tailwind CSS class merging with twMerge', () => {
    it('should merge conflicting tailwind classes correctly', () => {
      const result = cn('text-red-500', 'text-blue-500');
      // twMerge should keep the last class
      expect(result).toContain('text-blue-500');
    });

    it('should handle tailwind responsive prefixes', () => {
      const result = cn('text-sm', 'md:text-lg', 'lg:text-xl');
      expect(result).toContain('text-sm');
      expect(result).toContain('md:text-lg');
      expect(result).toContain('lg:text-xl');
    });

    it('should handle tailwind hover/active states', () => {
      const result = cn('text-gray-700', 'hover:text-gray-900');
      expect(result).toContain('text-gray-700');
      expect(result).toContain('hover:text-gray-900');
    });
  });

  describe('complex classValue arrays', () => {
    it('should handle nested arrays', () => {
      const result = cn(['class1', 'class2'], ['class3', 'class4']);
      expect(result).toContain('class1');
      expect(result).toContain('class2');
      expect(result).toContain('class3');
      expect(result).toContain('class4');
    });

    it('should handle mixed types of inputs', () => {
      const condition = true;
      const result = cn(
        'base-class',
        ['array-class'],
        condition && 'conditional-class',
        { 'object-class': true, 'disabled': false }
      );
      expect(result).toBe('base-class array-class conditional-class object-class');
    });
  });

  describe('edge cases', () => {
    it('should handle large number of inputs', () => {
      const inputs = Array(20).fill('class');
      const result = cn(...inputs);
      expect(result.split(' ')).toHaveLength(20);
    });

    it('should handle objects with multiple keys', () => {
      const result = cn({
        'text-red': true,
        'text-blue': true,
        'bg-green': false,
        'hidden': true
      });
      expect(result).toContain('text-red');
      expect(result).toContain('text-blue');
      expect(result).not.toContain('bg-green');
      expect(result).toContain('hidden');
    });
  });
});
