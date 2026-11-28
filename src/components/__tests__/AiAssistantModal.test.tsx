import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AiAssistantModal } from '../AiAssistantModal.tsx';
import { getUiCopy } from '../../data/i18n.ts';
import * as aiAssistant from '../../utils/aiAssistant.ts';
import { HOSPITALITY_ITEMS } from '../../data/guideData.ts';

const copy = getUiCopy('es');

const baseProps = {
  isOpen: true,
  language: 'es' as const,
  copy,
  onClose: vi.fn(),
  onNavigate: vi.fn(),
};

beforeEach(() => {
  vi.restoreAllMocks();
  baseProps.onClose.mockClear();
  baseProps.onNavigate.mockClear();
});

describe('AiAssistantModal', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(<AiAssistantModal {...baseProps} isOpen={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders title and input when open', () => {
    render(<AiAssistantModal {...baseProps} />);
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByPlaceholderText(copy.aiInputPlaceholder)).toBeDefined();
  });

  it('calls onClose when back button is clicked', async () => {
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.click(screen.getByRole('button', { name: copy.backButton }));
    expect(baseProps.onClose).toHaveBeenCalledOnce();
  });

  it('shows loading state while query is in progress', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockImplementation(
      () => new Promise(() => {}), // never resolves
    );
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    const input = screen.getByPlaceholderText(copy.aiInputPlaceholder);
    await user.type(input, 'restaurante');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    expect(screen.getByText(copy.aiLoading)).toBeDefined();
  });

  it('shows fallback banner when isAiFallback is true', async () => {
    const validId = HOSPITALITY_ITEMS[0].id;
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [{ id: validId, reason: 'Buen sitio para comer' }],
      summary: '',
      isAiFallback: true,
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'comer');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(document.body.textContent).toContain(copy.aiFallbackBanner);
    });
  });

  it('does not show fallback banner when isAiFallback is false', async () => {
    const validId = HOSPITALITY_ITEMS[0].id;
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [{ id: validId, reason: 'Recomendación real' }],
      summary: 'Respuesta IA',
      isAiFallback: false,
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'comer');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(document.body.textContent).not.toContain(copy.aiFallbackBanner);
    });
  });

  it('calls onNavigate with correct target when a result is clicked', async () => {
    const validId = HOSPITALITY_ITEMS[0].id;
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [{ id: validId, reason: 'Restaurante destacado' }],
      summary: '',
      isAiFallback: false,
    });
    vi.spyOn(aiAssistant, 'resolveAiNavTarget').mockReturnValue({
      kind: 'block',
      blockId: 'donde-comer-y-beber',
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'cenar');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByText('Restaurante destacado')).toBeDefined();
    });
    const resultCard = screen.getByText('Restaurante destacado').closest('button');
    if (resultCard) await user.click(resultCard);
    expect(baseProps.onNavigate).toHaveBeenCalledWith({
      kind: 'block',
      blockId: 'donde-comer-y-beber',
    });
  });

  it('shows error state when queryAssistant throws', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockRejectedValue(new Error('Unexpected'));
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'algo');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByText(copy.aiError)).toBeDefined();
    });
  });

  it('submits query on Enter key press', async () => {
    const spy = vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [],
      summary: '',
      isAiFallback: true,
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    const input = screen.getByPlaceholderText(copy.aiInputPlaceholder);
    await user.type(input, 'aves{Enter}');
    await waitFor(() => {
      expect(spy).toHaveBeenCalledOnce();
    });
  });

  it('shows aiNoResults when items array is empty', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [],
      summary: '',
      isAiFallback: false,
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'xyz');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByText(copy.aiNoResults)).toBeDefined();
    });
  });
});
