// DEC-19 course sun: one ray per lesson, gold once the lesson is read on this device.
// Decorative: the text next to it always carries the same information.
export function CourseSun({ rays, current, size = 72, className = '' }: {
  rays: readonly { id: string; read: boolean }[]; current?: string; size?: number; className?: string;
}) {
  const step = 360 / Math.max(1, rays.length);
  return <svg className={`course-sun ${className}`} viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" focusable="false">
    {rays.map((ray, index) => <path key={ray.id} className="sun-ray" data-read={ray.read || undefined} data-current={ray.id === current || undefined}
      transform={`rotate(${index * step})`} d="M0 -44V-32" />)}
    <circle className="sun-core" r="21" />
  </svg>;
}
