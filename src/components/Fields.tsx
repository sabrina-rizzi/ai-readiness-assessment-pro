import { useId, type ReactNode } from 'react';
import type { Option } from '../content';
import { useT } from '../i18n';

interface Common<T extends string | number> {
  legend: string;
  help?: ReactNode;
  options: Option<T>[];
  invalid?: boolean;
}

function Group<T extends string | number>({ type, legend, help, options, invalid, isChecked, onPick }: Common<T> & {
  type: 'radio' | 'checkbox';
  isChecked: (value: T) => boolean;
  onPick: (value: T, checked: boolean) => void;
}) {
  const t = useT();
  const id = useId();
  const described = [help && `${id}-help`, invalid && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className="field" aria-describedby={described} data-invalid={invalid || undefined}>
      <legend>{legend}</legend>
      {help && <p className="help" id={`${id}-help`}>{help}</p>}
      {invalid && <p className="error" id={`${id}-error`}>{t('Manca questa risposta.', 'This answer is missing.')}</p>}
      <div className="options">
        {options.map((o) => (
          <label key={o.value} className="option">
            <input type={type} name={id} checked={isChecked(o.value)} onChange={(e) => onPick(o.value, e.target.checked)} />
            <span>
              {t(o.label)}
              {o.hint && <small>{t(o.hint)}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Choice<T extends string | number>({ value, onChange, ...rest }: Common<T> & { value: T | null; onChange: (value: T) => void }) {
  return <Group {...rest} type="radio" isChecked={(v) => v === value} onPick={onChange} />;
}

/** Scelta multipla in cui "nessuno" esclude tutte le altre risposte. */
export function MultiChoice<T extends string>({ value, onChange, ...rest }: Common<T | 'none'> & {
  value: (T | 'none')[];
  onChange: (value: (T | 'none')[]) => void;
}) {
  const pick = (v: T | 'none', checked: boolean) => {
    if (!checked) onChange(value.filter((x) => x !== v));
    else onChange(v === 'none' ? ['none'] : [...value.filter((x) => x !== 'none'), v]);
  };
  return <Group {...rest} type="checkbox" isChecked={(v) => value.includes(v)} onPick={pick} />;
}
