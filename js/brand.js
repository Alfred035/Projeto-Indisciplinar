/**
 * brand.js
 * Injeta o ícone de navalha (SVG original, desenhado para este projeto)
 * em todo elemento com a classe `.brand-mark`. Evita duplicar o mesmo
 * bloco de SVG em cada página HTML.
 */
(function () {
  const RAZOR_SVG = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ícone Navalha Barbearia">
      <circle cx="32" cy="32" r="31" stroke="var(--brass)" stroke-width="1.4" opacity="0.55"/>
      <g stroke="var(--text)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 40 L38 16" />
        <path d="M38 16 L46 16 L46 24 L40 24" fill="var(--accent)" />
        <path d="M14 40 C 12 42, 12 46, 15 48 C 18 50, 22 49, 24 46 L 34 34" />
      </g>
      <circle cx="17.5" cy="45" r="2.3" fill="var(--accent)" />
    </svg>
  `;

  function renderBrandMarks() {
    document.querySelectorAll('.brand-mark').forEach((el) => {
      el.innerHTML = RAZOR_SVG;
    });
  }

  document.addEventListener('DOMContentLoaded', renderBrandMarks);
})();
