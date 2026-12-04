import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntityDetailModal } from '../EntityDetailModal.tsx';
import { getUiCopy } from '../../data/i18n.ts';
import type { EntityCardItem } from '../../types/horeca.ts';

vi.mock('../../utils/shareAction.ts', () => ({
  triggerShare: vi.fn(),
}));

import { triggerShare } from '../../utils/shareAction.ts';

const copy = getUiCopy('es');

const mockItem: EntityCardItem = {
  id: 'test-item',
  blockId: 'donde-comer-y-beber',
  name: 'Bar Prueba',
  categoryKey: 'bar',
  categoryLabel: { es: 'Bar/Cafetería', en: 'Bar/Café', fr: 'Bar/Café', pt: 'Bar/Café' },
  badgeTone: 'bar',
  description: {
    es: 'Bar de prueba para tests unitarios.',
    en: 'Test bar for unit tests.',
    fr: 'Bar de test.',
    pt: 'Bar de teste.',
  },
  imagePath: 'images/test.jpg',
  address: 'C/ Test, 1',
  phone: '+34600000000',
  isPendingVerification: false,
};

const mockItemWithExtras: EntityCardItem = {
  ...mockItem,
  id: 'test-item-rich',
  zone: {
    es: 'Centro del municipio',
    en: 'Town centre',
    fr: 'Centre du bourg',
    pt: 'Centro da vila',
  },
  highlights: {
    es: 'Terraza · Tapas · Café',
    en: 'Terrace · Tapas · Coffee',
    fr: 'Terrasse · Tapas · Café',
    pt: 'Esplanada · Tapas · Café',
  },
  services: { wifi: true, parking: false, pool: false },
};

describe('EntityDetailModal', () => {
  beforeEach(() => {
    vi.mocked(triggerShare).mockResolvedValue('copied');
  });

  it('renders nothing when item is null', () => {
    const { container } = render(
      <EntityDetailModal item={null} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders item name and description when open', () => {
    render(
      <EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('Bar Prueba')).toBeDefined();
    expect(screen.getByText('Bar de prueba para tests unitarios.')).toBeDefined();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={onClose} />);
    await user.click(screen.getByLabelText(copy.detailClose));
    expect(onClose).toHaveBeenCalled();
  });

  it('renders zone and highlights when present', () => {
    render(
      <EntityDetailModal item={mockItemWithExtras} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(screen.getByText('Centro del municipio')).toBeDefined();
    expect(screen.getByText('Terraza · Tapas · Café')).toBeDefined();
    expect(screen.getByText(copy.detailZoneLabel)).toBeDefined();
    expect(screen.getByText(copy.detailHighlightsLabel)).toBeDefined();
  });

  it('shows wifi badge when service is present', () => {
    render(
      <EntityDetailModal item={mockItemWithExtras} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(screen.getByText(copy.badgeLabels.wifi)).toBeDefined();
  });

  it('shows phone link when phone present', () => {
    render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
    const phoneLink = screen.getByRole('link', { name: copy.actionCall });
    expect(phoneLink.getAttribute('href')).toBe('tel:+34600000000');
  });

  it('calls onAskAssistant with item name when button clicked', async () => {
    const onAsk = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <EntityDetailModal
        item={mockItem}
        language="es"
        copy={copy}
        onClose={onClose}
        onAskAssistant={onAsk}
      />,
    );
    await user.click(screen.getByRole('button', { name: copy.detailAskAssistant }));
    expect(onAsk).toHaveBeenCalledWith(mockItem.name);
    expect(onClose).toHaveBeenCalled();
  });

  it('does not render ask-assistant button when onAskAssistant is not provided', () => {
    render(
      <EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(screen.queryByText(copy.detailAskAssistant)).toBeNull();
  });

  it('closes on Escape key press', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={onClose} />);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('renders as a centered modal overlay (items-center)', () => {
    render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog.className).toContain('items-center');
    expect(dialog.className).not.toContain('items-end');
  });

  it('renders via portal into document.body', () => {
    render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('locks body scroll when open and restores on unmount', () => {
    const { unmount } = render(
      <EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />,
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  describe('share button', () => {
    it('renders share button with shareLabel text', () => {
      render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
      expect(screen.getByRole('button', { name: copy.shareLabel })).toBeDefined();
    });

    it('renders shareLabel in the active language', () => {
      const copyFr = getUiCopy('fr');
      render(<EntityDetailModal item={mockItem} language="fr" copy={copyFr} onClose={vi.fn()} />);
      expect(screen.getByRole('button', { name: copyFr.shareLabel })).toBeDefined();
    });

    it('calls triggerShare with item name, description and current URL', async () => {
      vi.mocked(triggerShare).mockResolvedValue('shared');
      const user = userEvent.setup();
      render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: copy.shareLabel }));
      expect(triggerShare).toHaveBeenCalledWith(
        mockItem.name,
        mockItem.description.es,
        window.location.href,
      );
    });

    it('shows shareCopied feedback when triggerShare returns copied', async () => {
      vi.mocked(triggerShare).mockResolvedValue('copied');
      const user = userEvent.setup();
      render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: copy.shareLabel }));
      expect(screen.getByRole('button', { name: copy.shareCopied })).toBeDefined();
    });

    it('does not show shareCopied feedback when triggerShare returns shared', async () => {
      vi.mocked(triggerShare).mockResolvedValue('shared');
      const user = userEvent.setup();
      render(<EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: copy.shareLabel }));
      expect(screen.queryByRole('button', { name: copy.shareCopied })).toBeNull();
    });

    it('resets share feedback when item changes', async () => {
      vi.mocked(triggerShare).mockResolvedValue('copied');
      const user = userEvent.setup();
      const { rerender } = render(
        <EntityDetailModal item={mockItem} language="es" copy={copy} onClose={vi.fn()} />,
      );
      await user.click(screen.getByRole('button', { name: copy.shareLabel }));
      expect(screen.getByRole('button', { name: copy.shareCopied })).toBeDefined();
      rerender(
        <EntityDetailModal item={mockItemWithExtras} language="es" copy={copy} onClose={vi.fn()} />,
      );
      expect(screen.getByRole('button', { name: copy.shareLabel })).toBeDefined();
    });
  });
});
