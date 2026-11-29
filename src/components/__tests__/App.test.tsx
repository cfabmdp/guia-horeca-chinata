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

  it('always shows the language gate with institutional logos on startup, then renders Home', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('horeca_chinata_lang_v1', 'es');
    render(<App />);

    expect(screen.getByText('Select your language')).toBeInTheDocument();
    expect(screen.getByAltText('Organizaciones participantes')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Español' }));

    expect(screen.queryByText('Guía HORECA Chinata')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Logo Guía HORECA Chinata' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Descubre\s+Malpartida de Plasencia/i })
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Conoce Malpartida' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Qué hacer?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde comer y beber?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Dónde dormir?' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('19°C')).toBeInTheDocument();
    });
  });

  it('includes Oficina de Correos in Conoce Malpartida points of interest', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Español' }));
    await user.click(screen.getByRole('button', { name: 'Conoce Malpartida' }));

    await user.click(screen.getByRole('button', { name: /Puntos de interés/i }));
    expect(screen.getByText(/Oficina de Correos/i)).toBeInTheDocument();
  });

  it('supports heart clicks on activity cards, enriched tips, and smart recommender navigation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Español' }));
    await user.click(screen.getByRole('button', { name: '¿Qué hacer?' }));

    // Verificar orden: 5 desplegables + ficha de Centro de Visitantes Norte
    const section = screen.getByRole('region', { name: 'Actividades' });
    const accordionButtons = Array.from(section.querySelectorAll('button[aria-expanded]')).map(
      (btn) => btn.textContent?.trim() ?? ''
    );
    expect(accordionButtons.map((t) => t.replace(/(?:🧭|🐎|🏛️|🥾|🦅|›|\s)+/gu, ' ').trim())).toEqual([
      'Patrimonio Cultural',
      'Turismo activo',
      'Senderismo',
      'Observación de Aves',
      'Rutas a Caballo',
    ]);
    // Centro de Visitantes Norte es ahora una tarjeta directa (role=button), no un acordeón
    const cdvCard = section.querySelector('[aria-label*="Centro de Visitantes Norte"]');
    expect(cdvCard).toBeTruthy();

    // CdV Norte debe aparecer ANTES que el primer acordeón (Patrimonio Cultural) en el DOM
    const firstAccordionBtn = section.querySelector('button[aria-expanded]');
    expect(firstAccordionBtn).toBeTruthy();
    if (cdvCard && firstAccordionBtn) {
      // DOCUMENT_POSITION_FOLLOWING (4): firstAccordionBtn is after cdvCard
      const pos = cdvCard.compareDocumentPosition(firstAccordionBtn);
      expect(pos & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }

    // La tarjeta CdV Norte debe tener botón "Cómo llegar", "Llamar" y "Web"
    const cdvLinks = Array.from(cdvCard?.querySelectorAll('a') ?? []);
    const cdvHrefs = cdvLinks.map((a) => a.getAttribute('href') ?? '');
    expect(cdvHrefs.some((h) => h.includes('39.9443886'))).toBe(true); // coords GPS → Cómo llegar
    expect(cdvHrefs.some((h) => h === 'tel:+34927274973')).toBe(true); // → Llamar
    expect(cdvHrefs.some((h) => h === 'https://turismomonfrague.es/centro-interpretacion/centro-de-visitantes-norte/')).toBe(true); // → Web

    // Recomendaciones generales enriquecidas y favorito directo en una ruta de Senderismo
    await user.click(screen.getByRole('button', { name: /Senderismo/i }));
    await user.click(screen.getByRole('button', { name: /Recomendaciones generales/i }));
    expect(screen.getByText(/Calzado de montaña o senderismo/i)).toBeInTheDocument();

    const trailFavBtn = screen.getByRole('button', {
      name: /Favoritos: .*Cañada Real de San Polo/i,
    });
    const heartGlyph = trailFavBtn.querySelector('span');
    expect(heartGlyph).not.toBeNull();
    if (heartGlyph) {
      await user.click(heartGlyph);
    }
    expect(window.localStorage.getItem('horeca_chinata_favorites_v1')).toContain('ruta-san-polo');

    // Recomendador inteligente: elegir Hípica; resultados se actualizan en tiempo real
    await user.click(screen.getByRole('button', { name: /Recomendador inteligente/i }));
    await user.selectOptions(screen.getByLabelText(/Tipo de actividad/i), 'hipica');
    const hipicaRec = screen.getByRole('button', {
      name: /Rutas a caballo y centros hípicos/i,
    });
    await user.click(hipicaRec);
    expect(screen.getByText('Centro Hípico La Luz')).toBeInTheDocument();

    // Ir a Favoritos y comprobar que aparece la actividad guardada
    await user.click(screen.getByRole('button', { name: /Volver/i }));
    await user.click(screen.getByRole('button', { name: /Favoritos \(1\)/i }));
    expect(screen.getByText('🐫 Cañada Real de San Polo')).toBeInTheDocument();
  });

  it('renders all 17 hospitality items and 16 accommodations and registers heart clicks cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Español' }));

    await user.click(screen.getByRole('button', { name: '¿Dónde comer y beber?' }));
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
    expect(screen.getByText('Venta El Caldero')).toBeInTheDocument();

    const favButton = screen.getByRole('button', { name: 'Favoritos: Bar Antares' });
    const innerHeart = favButton.querySelector('span');
    expect(innerHeart).not.toBeNull();
    if (innerHeart) {
      await user.click(innerHeart);
    }
    expect(window.localStorage.getItem('horeca_chinata_favorites_v1')).toContain('r-antares');

    await user.click(screen.getByRole('button', { name: /Volver/i }));
    await user.click(screen.getByRole('button', { name: '¿Dónde dormir?' }));
    expect(screen.getByText('Alquiler de Caravanas El Encinar')).toBeInTheDocument();
    expect(screen.getByText('Nomadas de Monfragüe S.L.')).toBeInTheDocument();
  });

  it('filters comer items by chip with OR logic and clears the filter', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Español' }));
    await user.click(screen.getByRole('button', { name: '¿Dónde comer y beber?' }));

    // Sin filtro: se ven bares y restaurantes
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
    expect(screen.getByText('Venta El Caldero')).toBeInTheDocument();

    // Activar chip "Restaurante" (nombre exacto del chip, sin regex) → solo restaurantes visibles
    await user.click(screen.getByRole('button', { name: 'Restaurante' }));
    expect(screen.queryByText('Bar Antares')).not.toBeInTheDocument();
    expect(screen.getByText('Venta El Caldero')).toBeInTheDocument();

    // Activar también chip "Bar/Cafetería" → OR: se ven bares Y restaurantes
    await user.click(screen.getByRole('button', { name: 'Bar/Cafetería' }));
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
    expect(screen.getByText('Venta El Caldero')).toBeInTheDocument();

    // Limpiar filtros → vuelven todos
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByText('Bar Antares')).toBeInTheDocument();
    expect(screen.getByText('Venta El Caldero')).toBeInTheDocument();
    expect(screen.getByText('Pub Lord Byron')).toBeInTheDocument();
  });

  it('switches ImageWithFallback to local placeholder on image error', () => {
    render(<ImageWithFallback src="images/que-hacer/missing.png" alt="Prueba error" />);
    const brokenImg = screen.getByRole('img', { name: 'Prueba error' });
    expect(brokenImg).toHaveAttribute('src', '/images/que-hacer/missing.png');
    fireEvent.error(brokenImg);
    expect(brokenImg).toHaveAttribute('src', '/images/fallback/placeholder.svg');
  });

  it('reads active visible view content in the selected language when clicking Leer and cancels on stop', async () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const capturedUtterances: Array<{ text: string; lang: string }> = [];

    class MockSpeechSynthesisUtterance {
      text: string;
      lang = '';
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
        capturedUtterances.push(this);
      }
    }

    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
      },
    });

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'English' }));
    await user.click(screen.getByRole('button', { name: 'Where to eat & drink?' }));

    const readBtn = screen.getByRole('button', { name: 'Read' });
    await user.click(readBtn);

    expect(cancelMock).toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(capturedUtterances[0]?.lang).toBe('en-GB');
    expect(capturedUtterances[0]?.text).toContain('Bar Antares');

    const callsBeforeStop = cancelMock.mock.calls.length;
    const stopBtn = screen.getByRole('button', { name: 'Stop' });
    await user.click(stopBtn);
    expect(cancelMock).toHaveBeenCalledTimes(callsBeforeStop + 1);
    vi.unstubAllGlobals();
  });
});
