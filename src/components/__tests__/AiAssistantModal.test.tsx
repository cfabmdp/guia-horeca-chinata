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

  it('calls onClose (and clears history) when back button is clicked', async () => {
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.click(screen.getByRole('button', { name: copy.backButton }));
    expect(baseProps.onClose).toHaveBeenCalledOnce();
  });

  it('shows loading state while query is in progress', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockImplementation(
      () => new Promise(() => {}),
    );
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    const input = screen.getByPlaceholderText(copy.aiInputPlaceholder);
    await user.type(input, 'restaurante');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    expect(screen.getByText(copy.aiLoading)).toBeDefined();
  });

  it('shows summary and navigable result card when query resolves', async () => {
    const validId = HOSPITALITY_ITEMS[0].id;
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [{ id: validId, reason: 'Restaurante destacado' }],
      summary: 'Estos son los mejores lugares para comer.',
      suggestions: [],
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
      expect(screen.getByText('Estos son los mejores lugares para comer.')).toBeDefined();
    });
    const resultCard = screen.getByText('Restaurante destacado').closest('button');
    if (resultCard) await user.click(resultCard);
    expect(baseProps.onNavigate).toHaveBeenCalledWith({
      kind: 'block',
      blockId: 'donde-comer-y-beber',
    });
  });

  it('submits query on Enter key press', async () => {
    const spy = vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [],
      summary: '',
      suggestions: [],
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
      suggestions: [],
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'xyz');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByText(copy.aiNoResults)).toBeDefined();
    });
  });

  it('shows suggestion chips and clicking one triggers a follow-up with enriched context', async () => {
    const spy = vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [],
      summary: '',
      suggestions: ['¿Dónde dormir?', 'Rutas de senderismo'],
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'cenar');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByText('¿Dónde dormir?')).toBeDefined();
    });
    await user.click(screen.getByText('¿Dónde dormir?'));
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    // Second call should include context fields including seenIds
    const secondCallContext = spy.mock.calls[1][3];
    expect(secondCallContext).toHaveProperty('lastRecommendedIds');
    expect(secondCallContext).toHaveProperty('previousIntents');
    expect(secondCallContext).toHaveProperty('lastMainIntent');
    expect(secondCallContext).toHaveProperty('seenIds');
  });

  it('accumulates conversation history (multiple turns visible)', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockResolvedValue({
      items: [],
      summary: '',
      suggestions: [],
    });
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    const input = screen.getByPlaceholderText(copy.aiInputPlaceholder);

    await user.type(input, 'comer{Enter}');
    await waitFor(() => expect(screen.getByText('comer')).toBeDefined());

    await user.type(input, 'dormir{Enter}');
    await waitFor(() => expect(screen.getByText('dormir')).toBeDefined());

    expect(screen.getByText('comer')).toBeDefined();
    expect(screen.getByText('dormir')).toBeDefined();
  });

  it('defensive catch leaves modal usable (no crash)', async () => {
    vi.spyOn(aiAssistant, 'queryAssistant').mockRejectedValue(new Error('Unexpected'));
    const user = userEvent.setup();
    render(<AiAssistantModal {...baseProps} />);
    await user.type(screen.getByPlaceholderText(copy.aiInputPlaceholder), 'algo');
    await user.click(screen.getByRole('button', { name: copy.aiSubmit }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(copy.aiInputPlaceholder)).toBeDefined();
    });
  });
});
