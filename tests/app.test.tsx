import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../app/src/App';

// Lightweight Leaflet stub for jsdom environment
vi.mock('leaflet', () => {
  const chainable = {
    addTo: () => chainable,
    bindTooltip: () => chainable,
    on: () => chainable,
    setIcon: () => chainable,
    setZIndexOffset: () => chainable,
    removeLayer: () => chainable,
    fitBounds: () => chainable,
    flyToBounds: () => chainable,
    flyTo: () => chainable,
    getZoom: () => 5,
    remove: () => {},
  };
  return {
    default: {
      map: () => chainable,
      tileLayer: () => chainable,
      polyline: () => chainable,
      marker: () => chainable,
      divIcon: () => ({}),
      latLngBounds: () => ({}),
    },
  };
});

describe('Across the High Andes Web App', () => {
  beforeEach(() => {
    window.location.hash = '#map';
    localStorage.clear();
  });

  it('renders the editorial masthead, 3-panel atlas, and syncs timeline clicks to the visual detail panel', () => {
    render(<App />);

    expect(document.getElementById('brand-home-btn')).toHaveTextContent('Across the High Andes');
    expect(screen.getByText('July 2027 Timeline')).toBeInTheDocument();

    // Click San Pedro de Atacama in timeline
    const atacamaBtn = document.getElementById('timeline-stop-03-san-pedro-atacama');
    expect(atacamaBtn).not.toBeNull();
    fireEvent.click(atacamaBtn!);

    // Right panel updates to San Pedro de Atacama
    expect(screen.getByRole('heading', { name: 'San Pedro de Atacama', level: 2 })).toBeInTheDocument();

    // Switch timeline to 25-day view
    fireEvent.click(document.getElementById('timeline-mode-days')!);
    expect(document.getElementById('timeline-day-20')).toBeInTheDocument();
  });

  it('navigates cleanly to Logistics, Culture & History, and Budget pages', () => {
    render(<App />);

    // Logistics page
    fireEvent.click(document.getElementById('nav-tab-logistics')!);
    expect(screen.getByText('Moving Smoothly Across Three Countries')).toBeInTheDocument();
    fireEvent.click(document.getElementById('logistics-tab-hotels')!);
    expect(screen.getByText('Accommodations & Family Stays')).toBeInTheDocument();

    // Culture & History page
    fireEvent.click(document.getElementById('nav-tab-culture')!);
    expect(screen.getByText('Stories Behind Every Valley & Pass')).toBeInTheDocument();
    expect(screen.getByText('Andean Food Tasting Bingo')).toBeInTheDocument();

    // Budget page + live calculator check
    fireEvent.click(document.getElementById('nav-tab-budget')!);
    const totalEl = document.getElementById('budget-grand-total');
    expect(totalEl).not.toBeNull();
    const initialText = totalEl!.textContent;

    fireEvent.click(document.getElementById('budget-preset-luxury')!);
    expect(totalEl!.textContent).not.toBe(initialText);
  });

  it('opens the Family Pitch modal with the Four Planets story', () => {
    render(<App />);
    fireEvent.click(document.getElementById('open-pitch-btn')!);
    expect(screen.getByText('Four Planets in One Summer')).toBeInTheDocument();
    fireEvent.click(document.getElementById('close-pitch-modal')!);
    expect(screen.queryByText('Four Planets in One Summer')).not.toBeInTheDocument();
  });

  it('opens the View Full photo carousel with footnotes, next/prev navigation, and All Trip gallery toggle', () => {
    render(<App />);
    const viewFullBtn = document.getElementById('photo-expand-btn');
    expect(viewFullBtn).not.toBeNull();
    fireEvent.click(viewFullBtn!);

    const modal = document.getElementById('photo-carousel-modal');
    expect(modal).not.toBeNull();
    expect(modal).toHaveTextContent('01 / 03');

    // Step forward with Next button
    fireEvent.click(document.getElementById('carousel-next-btn')!);
    expect(modal).toHaveTextContent('02 / 03');

    // Switch to full 29-photo expedition slideshow
    fireEvent.click(document.getElementById('carousel-scope-all')!);
    expect(modal).toHaveTextContent('/ 29');

    // Close via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.getElementById('photo-carousel-modal')).toBeNull();
  });
});
