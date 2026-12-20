/**
 * Icono Material Symbols reutilizable en cualquier vista (no acoplado a la landing).
 */
type MaterialIconProps = {
  name: string;
  className?: string;
  /** Iconos rellenos (p. ej. estrellas) */
  filled?: boolean;
};

export function MaterialIcon({
  name,
  className = "",
  filled = false,
}: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined asoleg-material-icon${filled ? " material-symbols-filled" : ""} ${className}`.trim()}
      aria-hidden
    >
      {name}
    </span>
  );
}
