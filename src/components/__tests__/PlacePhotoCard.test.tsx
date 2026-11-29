import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlacePhotoCard } from '../PlacePhotoCard.tsx';
import { getUiCopy } from '../../data/i18n.ts';
import type { EntityCardItem } from '../../types/horeca.ts';

const copy = getUiCopy('es');

const mockItem: EntityCardItem = {
  id: 'card-test',
  blockId: 'donde-comer-y-beber',
  name: 'Restaurante Test',
  categoryKey: 'restaurante',
  categoryLabel: { es: 'Restaurante', en: 'Restaurant', fr: 'Restaurant', pt: 'Restaurante' },
  badgeTone: 'restaurante',
  description: { es: 'Descripción.', en: 'Description.', fr: 'Description.', pt: 'Descrição.' },
  imagePath: 'images/test.jpg',
  address: 'C/ Test, 1',
  phone: '+34600000001',
  isPendingVerification: false,
};

describe('PlacePhotoCard', () => {
  it('renders item name', () => {
    render(
      <PlacePhotoCard
        item={mockItem}
        language="es"
        copy={copy}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
      />,
    );
    expect(screen.getByText('Restaurante Test')).toBeDefined();
  });

  it('calls onOpenDetail when card is clicked', async () => {
    const onOpenDetail = vi.fn();
    const user = userEvent.setup();
    render(
      <PlacePhotoCard
        item={mockItem}
        language="es"
        copy={copy}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
        onOpenDetail={onOpenDetail}
      />,
    );
    // Card article has role="button" and aria-label=item.name when onOpenDetail is provided
    await user.click(screen.getByRole('button', { name: mockItem.name }));
    expect(onOpenDetail).toHaveBeenCalledWith(mockItem);
  });

  it('does NOT call onOpenDetail when favorite button is clicked', async () => {
    const onOpenDetail = vi.fn();
    const onToggleFavorite = vi.fn();
    const user = userEvent.setup();
    render(
      <PlacePhotoCard
        item={mockItem}
        language="es"
        copy={copy}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
        onOpenDetail={onOpenDetail}
      />,
    );
    // Click the heart button — stopPropagation prevents modal from opening
    const heartBtn = screen.getByRole('button', { name: `${copy.favoritesLabel}: ${mockItem.name}` });
    await user.click(heartBtn);
    expect(onToggleFavorite).toHaveBeenCalledWith(mockItem.id);
    expect(onOpenDetail).not.toHaveBeenCalled();
  });

  it('does not have role button when onOpenDetail is not provided', () => {
    render(
      <PlacePhotoCard
        item={mockItem}
        language="es"
        copy={copy}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
      />,
    );
    // No card-level button role (only the heart button)
    const buttons = screen.getAllByRole('button');
    // Only the heart button should be present, no card-level button
    expect(buttons.every((b) => b.getAttribute('aria-label') !== mockItem.name)).toBe(true);
  });
});
