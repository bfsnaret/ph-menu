import { renderHook, act } from '@testing-library/react';
import { useMediaQuery } from './useMediaQuery';

describe('useMediaQuery', () => {
  let matchMediaMock: jest.Mock;

  beforeEach(() => {
    matchMediaMock = jest.fn();
    window.matchMedia = matchMediaMock;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return false when query does not match', () => {
    matchMediaMock.mockReturnValue({
      matches: false,
      media: '(min-width: 768px)',
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);
  });

  it('should return true when query matches', () => {
    matchMediaMock.mockReturnValue({
      matches: true,
      media: '(min-width: 768px)',
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(true);
  });

  it('should update when media query changes', () => {
    let changeHandler: (() => void) | undefined;
    
    const mediaQueryListMock = {
      matches: false,
      media: '(min-width: 768px)',
      addEventListener: jest.fn((event, handler) => {
        if (event === 'change') {
          changeHandler = handler;
        }
      }),
      removeEventListener: jest.fn(),
    };

    matchMediaMock.mockReturnValue(mediaQueryListMock);

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);

    // Simulate media query change to true
    act(() => {
      mediaQueryListMock.matches = true;
      if (changeHandler) {
        changeHandler();
      }
    });

    expect(result.current).toBe(true);

    // Simulate media query change back to false
    act(() => {
      mediaQueryListMock.matches = false;
      if (changeHandler) {
        changeHandler();
      }
    });

    expect(result.current).toBe(false);
  });
});
