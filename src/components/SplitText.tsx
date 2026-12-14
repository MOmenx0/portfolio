import { createElement, type ElementType } from 'react';

interface SplitTextProps {
  /** Each entry is rendered on its own masked line. */
  lines: string[];
  as?: ElementType;
  className?: string;
  id?: string;
  /** Split each word into characters (for character-level animation). */
  chars?: boolean;
}

/**
 * Renders text split into masked lines → words → (optionally) characters,
 * ready for staggered GSAP animation. The readable text is kept in aria-label
 * so screen readers hear whole words, not single letters.
 */
export function SplitText({ lines, as = 'h2', className, id, chars = true }: SplitTextProps) {
  const label = lines.join(' ');
  return createElement(
    as,
    { className, id, 'aria-label': label },
    lines.map((line, li) => {
      // Running character index within the line, exposed as --ci for CSS waves.
      let n = 0;
      return (
      <span className="split-line" aria-hidden="true" key={li}>
        {line.split(' ').map((word, wi, arr) => (
          <span className="split-word" key={wi}>
            {chars
              ? Array.from(word).map((ch, ci) => (
                  <span className="split-char" key={ci} style={{ ['--ci' as string]: n++ }}>
                    {ch}
                  </span>
                ))
              : <span className="split-char">{word}</span>}
            {wi < arr.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
      );
    }),
  );
}
