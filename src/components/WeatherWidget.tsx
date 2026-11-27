import { useCallback, useEffect, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import { fetchLocalWeather } from '../data/weather.ts';
import type { WeatherState } from '../types/horeca.ts';

interface WeatherWidgetProps {
  readonly copy: UiDictionary;
}

export function WeatherWidget({ copy }: WeatherWidgetProps) {
  const [state, setState] = useState<WeatherState>({ status: 'loading' });
  const [requestKey, setRequestKey] = useState(0);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setRequestKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchLocalWeather(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      });

    return () => {
      controller.abort();
    };
  }, [requestKey]);

  return (
    <aside
      aria-label={copy.weatherTitle}
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-red-800">
            {copy.weatherTitle}
          </p>
          <p className="mt-0.5 text-sm font-medium text-stone-700">{copy.weatherLocation}</p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-lg"
        >
          {state.status === 'success' && state.data.condition === 'rain' ? '🌧️' : '☀️'}
        </span>
      </div>

      {state.status === 'loading' && (
        <p className="mt-4 text-sm text-stone-600">{copy.weatherLoading}</p>
      )}

      {state.status === 'error' && (
        <div className="mt-4 space-y-2">
          <p className="text-sm text-stone-600">{copy.weatherError}</p>
          <button
            type="button"
            onClick={retry}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
          >
            {copy.weatherRetry}
          </button>
        </div>
      )}

      {state.status === 'success' && (
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <div>
            <p className="text-3xl font-bold tracking-tight text-stone-900">
              {state.data.temperatureC}°C
            </p>
            <p className="mt-0.5 text-sm font-medium text-stone-700">
              {copy.weatherConditions[state.data.condition]}
            </p>
          </div>
          <p className="text-xs text-stone-600">
            {copy.weatherWindLabel}:{' '}
            <span className="font-semibold text-stone-800">{state.data.windKmh} km/h</span>
          </p>
        </div>
      )}
    </aside>
  );
}
