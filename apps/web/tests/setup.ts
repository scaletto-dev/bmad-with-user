import '@testing-library/jest-dom';
import { vi, beforeEach } from 'vitest';

// Mock Next.js router
const mockPush = vi.fn();
const mockBack = vi.fn();
const mockForward = vi.fn();
const mockRefresh = vi.fn();
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    forward: mockForward,
    refresh: mockRefresh,
    replace: mockReplace,
    pathname: '/',
    query: {},
    asPath: '/',
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Global test utilities
declare global {
  var mockRouter: {
    push: typeof mockPush;
    back: typeof mockBack;
    forward: typeof mockForward;
    refresh: typeof mockRefresh;
    replace: typeof mockReplace;
  };
}

globalThis.mockRouter = {
  push: mockPush,
  back: mockBack,
  forward: mockForward,
  refresh: mockRefresh,
  replace: mockReplace,
};

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
});
