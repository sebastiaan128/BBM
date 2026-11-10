/**
 * Valkuil voor spambots. Mensen zien en bereiken dit veld niet (buiten beeld,
 * verborgen voor schermlezers, niet met Tab te bereiken). Bots die elk veld
 * invullen, vullen dit ook in, en dan gooit Netlify de inzending weg.
 *
 * De naam moet gelijk zijn aan netlify-honeypot="bot-field" in index.html.
 * Lees de waarde bij het versturen uit met honeypotValue().
 */
export const HONEYPOT_NAME = 'bot-field';

export default function Honeypot() {
  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}
    >
      <label>
        Niet invullen als je een mens bent:
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** Haalt de waarde van het honeypot-veld uit het verzonden formulier. */
export function honeypotValue(form: HTMLFormElement): string {
  return String(new FormData(form).get(HONEYPOT_NAME) ?? '');
}
