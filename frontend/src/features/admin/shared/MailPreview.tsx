import { fillSample } from "@/features/admin/configuracion/mail-template";

type MailPreviewProps = { subject: string; html: string; title: string };

/** Así llega el correo. El marco va aislado (sandbox): el HTML no puede ejecutar nada en el panel. */
export function MailPreview({ subject, html, title }: MailPreviewProps) {
  return (
    <figure className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      <figcaption className="truncate border-b border-outline-variant px-3 py-2 text-body-md font-semibold text-on-surface">
        {fillSample(subject)}
      </figcaption>
      <iframe title={title} sandbox="" srcDoc={fillSample(html)} className="min-h-[55dvh] w-full flex-1 bg-white" />
    </figure>
  );
}
