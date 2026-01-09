import { cn } from '@/lib/utils';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

describe('cn (classnames utility)', () => {
  // Mock dependencies
  jest.mock('clsx');
  jest.mock('tailwind-merge');

  const mockClsx = clsx as jest.MockedFunction<typeof clsx>;
  const mockTwMerge = twMerge as jest.MockedFunction<typeof twMerge>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('happy path', () => {
    it('should merge classnames correctly', () => {
      // Given
      const input = ['class1', 'class2', { conditional: true }];
      const expectedMerged = 'merged-class';
      mockClsx.mockReturnValue('clsx-result');
      mockTwMerge.mockReturnValue(expectedMerged);

      // When
      const result = cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledWith(...input);
      expect(mockTwMerge).toHaveBeenCalledWith('clsx-result');
      expect(result).toBe(expectedMerged);
    });

    it('should handle empty input', () => {
      // Given
      mockClsx.mockReturnValue('');
      mockTwMerge.mockReturnValue('');

      // When
      const result = cn();

      // Then
      expect(mockClsx).toHaveBeenCalledWith();
      expect(mockTwMerge).toHaveBeenCalledWith('');
      expect(result).toBe('');
    });

    it('should handle single class name', () => {
      // Given
      const input = ['single-class'];
      mockClsx.mockReturnValue('single-class');
      mockTwMerge.mockReturnValue('single-class');

      // When
      const result = cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledWith('single-class');
      expect(result).toBe('single-class');
    });

    it('should handle object classnames', () => {
      // Given
      const input = [{ 'class-a': true, 'class-b': false }];
      mockClsx.mockReturnValue('class-a');
      mockTwMerge.mockReturnValue('class-a');

      // When
      const result = cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledWith({ 'class-a': true, 'class-b': false });
      expect(result).toBe('class-a');
    });

    it('should handle array of classnames', () => {
      // Given
      const input = [['arr1', 'arr2']];
      mockClsx.mockReturnValue('arr1 arr2');
      mockTwMerge.mockReturnValue('arr1 arr2');

      // When
      const result = cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledWith(['arr1', 'arr2']);
      expect(result).toBe('arr1 arr2');
    });
  });

  describe('edge cases', () => {
    it('should handle null and undefined inputs gracefully', () => {
      // Given
      const input = [null, undefined, 'valid-class', null];
      mockClsx.mockReturnValue('valid-class');
      mockTwMerge.mockReturnValue('valid-class');

      // When
      const result = cn(...input);

      // Then
      expect(result).toBe('valid-class');
    });

    it('should handle empty strings', () => {
      // Given
      const input = ['', 'class', ''];
      mockClsx.mockReturnValue('class');
      mockTwMerge.mockReturnValue('class');

      // When
      const result = cn(...input);

      // Then
      expect(result).toBe('class');
    });

    it('should handle false and 0 values in objects', () => {
      // Given
      const input = [{ active: false, count: 0, name: 'test' }];
      mockClsx.mockReturnValue('name test');
      mockTwMerge.mockReturnValue('name test');

      // When
      const result = cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledWith({ active: false, count: 0, name: 'test' });
      expect(result).toBe('name test');
    });

    it('should pass through unknown types without crashing', () => {
      // Given
      const input = ['class1', 123, { nested: { deep: true } }] as unknown as Parameters<typeof cn>;
      mockClsx.mockReturnValue('class1 123 [object Object]');
      mockTwMerge.mockReturnValue('class1 123 [object Object]');

      // When
      const result = cn(...input);

      // Then
      expect(result).toBe('class1 123 [object Object]');
    });
  });

  describe('error scenarios', () => {
    it('should handle clsx throwing an error gracefully', () => {
      // Given
      const input = ['class1'];
      mockClsx.mockImplementation(() => {
        throw new Error('clsx error');
      });

      // When/Then
      expect(() => cn(...input)).toThrow('clsx error');
    });

    it('should handle twMerge throwing an error gracefully', () => {
      // Given
      const input = ['class1'];
      mockClsx.mockReturnValue('class1');
      mockTwMerge.mockImplementation(() => {
        throw new Error('twMerge error');
      });

      // When/Then
      expect(() => cn(...input)).toThrow('twMerge error');
    });
  });

  describe('integration with clsx and tailwind-merge', () => {
    it('should call clsx with all provided arguments', () => {
      // Given
      const input = ['base', { modifier: true }, 'another', { 'conditional-class': false }];
      mockClsx.mockReturnValue('base another');
      mockTwMerge.mockReturnValue('base another');

      // When
      cn(...input);

      // Then
      expect(mockClsx).toHaveBeenCalledTimes(1);
      const callArgs = mockClsx.mock.calls[0];
      expect(callArgs).toHaveLength(4);
      expect(callArgs[0]).toBe('base');
      expect(callArgs[1]).toEqual({ modifier: true });
      expect(callArgs[2]).toBe('another');
      expect(callArgs[3]).toEqual({ 'conditional-class': false });
    });

    it('should pass clsx result to twMerge', () => {
      // Given
      const input = ['test'];
      const clsxOutput = 'clsx-output';
      mockClsx.mockReturnValue(clsxOutput);
      mockTwMerge.mockReturnValue('final-output');

      // When
      cn(...input);

      // Then
      expect(mockTwMerge).toHaveBeenCalledWith(clsxOutput);
    });
  });
});
