type CategoryLabelProps = {
  name: string;
  /** Todas las especialidades del despacho, incluida la que se muestra */
  all?: string[];
  className?: string;
};

/** Especialidad de un despacho con el "+N" de las demás; el nombre se recorta, el número no. */
export function CategoryLabel({ name, all = [], className = "" }: CategoryLabelProps) {
  const extra = all.length - 1;
  return (
    <span className={`flex max-w-full min-w-0 items-center gap-1.5 ${className}`.trim()}>
      <span className="truncate">{name}</span>
      {extra > 0 ? <span className="shrink-0 font-semibold">+{extra}</span> : null}
    </span>
  );
}
