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
    setView: () => chainable,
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

  it('renders clean header without Family Pitch/Wishlist and syncs timeline clicks to detail panel & bottom tabs', () => {
    render(<App />);

    expect(document.getElementById('brand-home-btn')).toHaveTextContent('Across the High Andes');
    expect(document.getElementById('open-pitch-btn')).toBeNull();
    expect(screen.getByText('27-Day Timeline')).toBeInTheDocument();

    // Click San Pedro de Atacama in timeline
    fireEvent.click(document.getElementById('timeline-stop-03-san-pedro-atacama')!);
    expect(screen.getByRole('heading', { name: 'San Pedro de Atacama', level: 2 })).toBeInTheDocument();

    // Switch bottom panel to Where to Stay, Where to Eat, and Getting Here & Upgrades
    fireEvent.click(document.getElementById('bottom-tab-stay')!);
    expect(screen.getByText('Where to Stay in San Pedro de Atacama')).toBeInTheDocument();

    fireEvent.click(document.getElementById('bottom-tab-eat')!);
    expect(screen.getByText('Where to Eat in San Pedro de Atacama')).toBeInTheDocument();

    fireEvent.click(document.getElementById('bottom-tab-transport')!);
    expect(screen.getByText('Getting to San Pedro de Atacama')).toBeInTheDocument();

    // Switch timeline to 27-day view
    fireEvent.click(document.getElementById('timeline-mode-days')!);
    expect(document.getElementById('timeline-day-27')).toBeInTheDocument();
  });

  it('navigates cleanly to top-level Hotels & Stays, Logistics, Culture & History, and Budget pages', () => {
    render(<App />);

    // Top-level visual Hotels & Stays page
    fireEvent.click(document.getElementById('nav-tab-hotels')!);
    expect(screen.getByRole('heading', { name: 'Hotels & Family Stays', level: 1 })).toBeInTheDocument();
    fireEvent.click(document.getElementById('hotels-filter-04-uyuni-expedition')!);
    expect(screen.getByText(/Tayka del Desierto/)).toBeInTheDocument();

    // Logistics page + verified operator links
    fireEvent.click(document.getElementById('nav-tab-logistics')!);
    expect(screen.getByText('Moving Smoothly Across Three Countries')).toBeInTheDocument();
    fireEvent.click(document.getElementById('logistics-tab-transport')!);
    expect(screen.getByText(/World White Travel/)).toBeInTheDocument();
    expect(screen.getByText(/Larus Tour/)).toBeInTheDocument();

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

    // Options to Discuss page + interactive starring
    fireEvent.click(document.getElementById('nav-tab-options')!);
    expect(screen.getByRole('heading', { name: 'Family Options to Discuss', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Isla Damas/, level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Ojos del Salado/, level: 3 })).toBeInTheDocument();
    fireEvent.click(document.getElementById('star-option-opt-isla-damas')!);
    expect(document.getElementById('star-option-opt-isla-damas')).toHaveTextContent('Interested');
  });

  it('opens the View Full photo carousel with footnotes, next/prev navigation, and All Trip gallery toggle', () => {
    render(<App />);
    const viewFullBtn = document.getElementById('photo-expand-btn');
    expect(viewFullBtn).not.toBeNull();
    fireEvent.click(viewFullBtn!);

    const modal = document.getElementById('photo-carousel-modal');
    expect(modal).not.toBeNull();
    expect(modal).toHaveTextContent('01 / 03');

    fireEvent.click(document.getElementById('carousel-next-btn')!);
    expect(modal).toHaveTextContent('02 / 03');

    fireEvent.click(document.getElementById('carousel-scope-all')!);
    expect(modal).toHaveTextContent('/ 29');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.getElementById('photo-carousel-modal')).toBeNull();
  });
});
