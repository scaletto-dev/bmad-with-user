import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../../tests/test-utils';
import HomePage from './page';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe('HomePage', () => {
  it('should render the page title', () => {
    render(<HomePage />);
    
    expect(screen.getByRole('heading', { 
      name: /user management application/i 
    })).toBeInTheDocument();
  });

  it('should show redirecting message', () => {
    render(<HomePage />);
    
    expect(screen.getByText(/redirecting to users/i)).toBeInTheDocument();
  });

  it('should have proper styling classes', () => {
    const { container } = render(<HomePage />);
    
    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toHaveClass('min-h-screen', 'bg-gray-50');
  });
});
