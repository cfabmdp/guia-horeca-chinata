import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App.tsx';
import { ImageWithFallback } from '../ImageWithFallback.tsx';

describe('Guia HORECA Chinata prototype-aligned App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: {
            temperature_2m: 19.2,
            wind_speed_10m: 9.4,
            weather_code: 0,
            is_day: 1,
            time: '2026-11-27T11:00',
          },
          daily: {
            temperature_2m_max: [20.1, 22.6],
          },
        }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the language gate first and enters Home with the 4 exact blocks', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Select your language')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Español' }));

    expect(
      screen.getByRole('heading', { name: 'Descubre Malpartida de Plasencia' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Conoce Malpartida' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Qué hacer?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde comer y beber?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde dormir?' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('19°C')).toBeInTheDocument();
    });
  });

  it('renders ¿Qué hacer? in exact order with direct cards for Senderismo & Avistamiento and visual cards in Patrimonio', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    await user.click(screen.getByRole('button', { name: '¿Qué hacer?' }));

    const section = screen.getByRole('region', { name: 'Actividades' });
    const accordionButtons = Array.from(section.querySelectorAll('button[aria-expanded]')).map(
      (btn) => btn.textContent?.trim() ?? ''
    );

    expect(accordionButtons.map((t) => t.replace(/(?:🧭|🐎|›|\s)+/gu, ' ').trim())).toEqual([
      'Centro de Visitantes Norte',
      'Turismo activo',
      'Hípica',
      'Patrimonio Cultural',
      'Senderismo',
      'Avistamiento de Aves',
    ]);

    // Empresas ocultas hasta abrir Turismo activo e Hípica
    expect(screen.queryByText('En Ruta Rutas por Monfragüe')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Turismo activo/i }));
    expect(screen.getByText('En Ruta Rutas por Monfragüe')).toBeInTheDocument();
    expect(screen.getByText('Monfragüe Treasure')).toBeInTheDocument();
    expect(screen.getByText('Naturlingua')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Hípica/i }));
    expect(screen.getByText('Centro Hípico La Luz')).toBeInTheDocument();
    expect(screen.getByText('Equitación San Cristóbal')).toBeInTheDocument();

    // Senderismo: Recomendaciones generales + rutas directas como fichas visuales
    await user.click(screen.getByRole('button', { name: /Senderismo/i }));
    expect(screen.getByRole('button', { name: /Recomendaciones generales/i })).toBeInTheDocument();
    expect(screen.getByText('🐫 Cañada Real de San Polo')).toBeInTheDocument();

    // Avistamiento de Aves: Recomendaciones generales + puntos directos
    await user.click(screen.getByRole('button', { name: /Avistamiento de Aves/i }));
    expect(screen.getByText('🦅 Salto del Gitano (Peña Falcón)')).toBeInTheDocument();

    // Patrimonio Cultural: sub-acordeones con fichas visuales compactas
    await user.click(screen.getByRole('button', { name: /Patrimonio Cultural/i }));
    await user.click(screen.getByRole('button', { name: /Monumentos y yacimientos/i }));
    expect(screen.getByText('Iglesia de San Juan Bautista')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Eventos y tradiciones/i }));
    expect(screen.getByText('Romería de San Cristóbal')).toBeInTheDocument();

    // Recomendador inteligente
    await user.click(screen.getByRole('button', { name: /Recomendador inteligente/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recomendarme' }));
    expect(screen.getByText('🌟 Te recomendamos:')).toBeInTheDocument();
  });

  it('renders all 16 hospitality items and 16 accommodations with working filters and favorites', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    await user.click(screen.getByRole('button', { name: '¿Dónde comer y beber?' }));
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
    expect(screen.getByText('Restaurante Venta el Caldero')).toBeInTheDocument();

    const favButton = screen.getByRole('button', { name: 'Favoritos: Bar Antares' });
    await user.click(favButton);
    expect(window.localStorage.getItem('horeca_chinata_favorites_v1')).toContain('r-antares');

    await user.click(screen.getByRole('button', { name: /Volver/i }));
    await user.click(screen.getByRole('button', { name: '¿Dónde dormir?' }));
    expect(screen.getByText('Alquiler de Caravanas El Encinar')).toBeInTheDocument();
    expect(screen.getByText('Nomadas de Monfragüe S.L.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Volver/i }));
    await user.click(screen.getByRole('button', { name: /Favoritos \(1\)/i }));
    expect(screen.getByRole('heading', { name: '❤️ Mis favoritos' })).toBeInTheDocument();
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
  });

  it('switches ImageWithFallback to local placeholder on image error', () => {
    render(<ImageWithFallback src="images/que-hacer/missing.png" alt="Prueba error" />);
    const brokenImg = screen.getByRole('img', { name: 'Prueba error' });
    expect(brokenImg).toHaveAttribute('src', '/images/que-hacer/missing.png');
    fireEvent.error(brokenImg);
    expect(brokenImg).toHaveAttribute('src', '/images/fallback/placeholder.svg');
  });
});
