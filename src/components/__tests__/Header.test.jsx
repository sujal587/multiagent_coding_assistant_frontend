import React from 'react';
import { render, screen } from '@testing-library/react';
import Header from '../Header';

describe('Header Component', () => {
  it('renders default title when no title prop is provided', () => {
    render(<Header />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    expect(screen.getByText('Welcome back.')).toBeInTheDocument();
  });

  it('renders custom title and user welcome message', () => {
    const user = { name: 'Sujal Kumar' };
    render(<Header title="Agent Workspace" user={user} />);
    
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Agent Workspace');
    expect(screen.getByText('Welcome back, Sujal!')).toBeInTheDocument();
  });

  it('renders dark mode and notification buttons', () => {
    render(<Header />);
    expect(screen.getByTitle('Dark Mode Active')).toBeInTheDocument();
    expect(screen.getByTitle('Notifications')).toBeInTheDocument();
  });
});
