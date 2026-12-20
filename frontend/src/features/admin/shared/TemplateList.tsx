import type { MailTemplate } from "@/features/admin/configuracion/mail-template";

type TemplateListProps = {
  templates: MailTemplate[];
  selectedId: number | null | undefined;
  onSelect: (id: number) => void;
};

/** Lista de plantillas de correo con la elegida resaltada. */
export function TemplateList({ templates, selectedId, onSelect }: TemplateListProps) {
  return (
    <ul className="flex flex-col gap-1">
      {templates.map((template) => (
        <li key={template.id}>
          <button
            type="button"
            onClick={() => onSelect(template.id)}
            aria-current={template.id === selectedId}
            className="min-h-11 w-full rounded-lg border border-transparent px-3 py-2 text-left text-body-md text-on-surface hover:bg-primary-container/5 aria-[current=true]:border-secondary/50 aria-[current=true]:bg-secondary-container/30 aria-[current=true]:font-semibold"
          >
            {template.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
