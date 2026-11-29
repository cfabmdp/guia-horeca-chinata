import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActivityDetailModal } from '../ActivityDetailModal.tsx';
import { getUiCopy } from '../../data/i18n.ts';
import type { VisualActivityCard } from '../../types/horeca.ts';

const copy = getUiCopy('es');

const mockCard: VisualActivityCard = {
  id: 'pat-test',
  title: { es: 'Iglesia de Prueba', en: 'Test Church', fr: 'Église de test', pt: 'Igreja de teste' },
  badge: { es: 'Patrimonio', en: 'Heritage', fr: 'Patrimoine', pt: 'Património' },
  description: { es: 'Descripción de prueba.', en: 'Test description.', fr: 'Description.', pt: 'Descrição.' },
  imagePath: 'images/test.jpg',
  lat: 39.98,
  lng: -6.04,
};

const mockRoute: VisualActivityCard = {
  id: 'ruta-test',
  title: { es: 'Ruta de prueba', en: 'Test route', fr: 'Route test', pt: 'Rota teste' },
  badge: { es: '5 km', en: '5 km', fr: '5 km', pt: '5 km' },
  description: { es: 'Ruta por el bosque.', en: 'Forest trail.', fr: 'Piste forestière.', pt: 'Trilho florestal.' },
  imagePath: 'images/test-route.jpg',
  externalUrl: 'https://wikiloc.com/test',
};

const mockWithPhone: VisualActivityCard = {
  id: 'act-centro-visitantes',
  title: { es: 'Centro de Visitantes', en: 'Visitor Centre', fr: "Centre d'accueil", pt: 'Centro de Visitantes' },
  badge: { es: 'Centro de Visitantes · Monfragüe', en: 'Visitor Centre · Monfragüe', fr: "Centre d'accueil · Monfragüe", pt: 'Centro de Visitantes · Monfragüe' },
  description: {
    es: 'Tu punto de partida para descubrir el Parque Nacional de Monfragüe.',
    en: 'Your starting point for exploring Monfragüe National Park.',
    fr: "Votre point de départ pour découvrir le Parc National de Monfragüe.",
    pt: 'O seu ponto de partida para explorar o Parque Nacional de Monfragüe.',
  },
  imagePath: 'images/test.jpg',
  lat: 39.9443886,
  lng: -6.0809055,
  phone: '+34927274973',
  externalUrl: 'https://turismomonfrague.es/centro-interpretacion/centro-de-visitantes-norte/',
};

describe('ActivityDetailModal', () => {
  it('renders nothing when card is null', () => {
    const { container } = render(
      <ActivityDetailModal card={null} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders title and description when open', () => {
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />);
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('Iglesia de Prueba')).toBeDefined();
    expect(screen.getByText('Descripción de prueba.')).toBeDefined();
  });

  it('renders badge', () => {
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />);
    expect(screen.getByText('Patrimonio')).toBeDefined();
  });

  it('shows directions link when lat/lng present', () => {
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />);
    // emoji aria-hidden; accessible name is copy.actionDirections
    const link = screen.getByRole('link', { name: copy.actionDirections });
    expect(link.getAttribute('href')).toContain('39.98');
    expect(link.getAttribute('href')).toContain('-6.04');
  });

  it('shows Wikiloc link for route cards', () => {
    render(<ActivityDetailModal card={mockRoute} language="es" copy={copy} onClose={vi.fn()} />);
    const link = screen.getByRole('link', { name: copy.actionWikiloc });
    expect(link.getAttribute('href')).toBe('https://wikiloc.com/test');
  });

  it('shows phone link when phone present', () => {
    render(<ActivityDetailModal card={mockWithPhone} language="es" copy={copy} onClose={vi.fn()} />);
    const link = screen.getByRole('link', { name: copy.actionCall });
    expect(link.getAttribute('href')).toBe('tel:+34927274973');
  });

  it('shows web link with correct URL for CdV Norte (externalUrl, non-route)', () => {
    render(<ActivityDetailModal card={mockWithPhone} language="es" copy={copy} onClose={vi.fn()} />);
    const link = screen.getByRole('link', { name: copy.actionWeb });
    expect(link.getAttribute('href')).toBe(
      'https://turismomonfrague.es/centro-interpretacion/centro-de-visitantes-norte/',
    );
  });

  it('shows tourist-focused description for CdV Norte', () => {
    render(<ActivityDetailModal card={mockWithPhone} language="es" copy={copy} onClose={vi.fn()} />);
    // Description contains tourist orientation, not address/hours
    expect(screen.getByText(/punto de partida/i)).toBeTruthy();
    // Multiple elements may contain "Monfragüe" (badge + description) — just verify at least one
    expect(screen.queryAllByText(/Monfragüe/i).length).toBeGreaterThan(0);
  });

  it('calls onClose when close button clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={onClose} />);
    await user.click(screen.getByLabelText(copy.detailClose));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onAskAssistant with card title and closes modal', async () => {
    const onAsk = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <ActivityDetailModal
        card={mockCard}
        language="es"
        copy={copy}
        onClose={onClose}
        onAskAssistant={onAsk}
      />,
    );
    await user.click(screen.getByRole('button', { name: copy.detailAskAssistant }));
    expect(onAsk).toHaveBeenCalledWith('Iglesia de Prueba');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on Escape key', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={onClose} />);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('renders as a centered modal overlay', () => {
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog.className).toContain('items-center');
    expect(dialog.className).not.toContain('items-end');
  });

  it('renders via portal into document.body', () => {
    render(<ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />);
    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('locks body scroll when open and restores on unmount', () => {
    const { unmount } = render(
      <ActivityDetailModal card={mockCard} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });
});
