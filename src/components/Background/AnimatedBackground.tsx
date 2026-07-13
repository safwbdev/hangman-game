/**
 * Purely decorative, ambient background blobs. Pointer-events are disabled
 * and the element is aria-hidden since it carries no information. Motion is
 * plain CSS (see `.bg-blob` + `float-*` keyframes in index.css) so it's
 * automatically neutralized by the global `prefers-reduced-motion` rule
 * without any extra JS branching.
 */
export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <span
        className="bg-blob"
        style={{
          top: '-8%',
          left: '5%',
          width: '38vmax',
          height: '38vmax',
          background: 'radial-gradient(circle, rgba(255,107,157,0.35), transparent 70%)',
          animation: 'float-a 22s ease-in-out infinite',
        }}
      />
      <span
        className="bg-blob"
        style={{
          top: '15%',
          right: '-10%',
          width: '34vmax',
          height: '34vmax',
          background: 'radial-gradient(circle, rgba(108,92,231,0.32), transparent 70%)',
          animation: 'float-b 26s ease-in-out infinite',
        }}
      />
      <span
        className="bg-blob"
        style={{
          bottom: '-12%',
          left: '20%',
          width: '32vmax',
          height: '32vmax',
          background: 'radial-gradient(circle, rgba(63,203,192,0.3), transparent 70%)',
          animation: 'float-c 20s ease-in-out infinite',
        }}
      />
    </div>
  );
}
