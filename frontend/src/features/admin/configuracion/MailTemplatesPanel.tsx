"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MAIL_TEMPLATES_PATH, type MailTemplate } from "@/features/admin/configuracion/mail-template";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { fichaButtonClass, fichaInputClass, fichaLabelClass } from "@/features/admin/shared/FichaDialog";
import { MailPreview } from "@/features/admin/shared/MailPreview";
import { TemplateList } from "@/features/admin/shared/TemplateList";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Sin `id` es una plantilla que todavía no se ha creado. */
type Draft = { id: number | null; name: string; subject: string; html: string };

const STARTER_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; color: #1f2937; padding: 24px; }
  </style>
</head>
<body>
  <p>Hola {nombre},</p>
  <p></p>
</body>
</html>`;

const primaryClass = `${fichaButtonClass} bg-primary-container text-on-primary`;
const secondaryClass = `${fichaButtonClass} border border-outline-variant text-on-surface`;

/** Plantillas de correo: lista a un lado y, al otro, cómo se ve la elegida o su editor. */
export function MailTemplatesPanel({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const { mail: t } = useI18n().dictionary.admin;
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<MailTemplate | null>(null);
  const [saving, setSaving] = useState(false);
  const selected = templates.find((item) => item.id === selectedId) ?? templates[0];

  const load = useCallback(
    () =>
      adminRequest<MailTemplate[]>(MAIL_TEMPLATES_PATH)
        .then(setTemplates)
        .catch((caught: Error) => toastService.error(caught.message || t.error)),
    [t.error],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // El diálogo de configuración pregunta antes de cerrar si hay algo sin guardar
  const changeDraft = (next: Draft | null) => {
    setDraft(next);
    onDirtyChange(next !== null);
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const { id, ...data } = draft;
      const saved = await adminRequest<MailTemplate>(id ? `${MAIL_TEMPLATES_PATH}/${id}` : MAIL_TEMPLATES_PATH, id ? "PUT" : "POST", data);
      await load();
      setSelectedId(saved.id);
      changeDraft(null);
      toastService.success(t.templateSaved);
    } catch (caught) {
      toastService.error((caught as Error).message || t.error);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (template: MailTemplate) => {
    setToDelete(null);
    try {
      await adminRequest(`${MAIL_TEMPLATES_PATH}/${template.id}`, "DELETE");
      await load();
      toastService.success(t.templateDeleted);
    } catch (caught) {
      toastService.error((caught as Error).message || t.error);
    }
  };

  const incomplete = !draft?.name.trim() || !draft.subject.trim() || !draft.html.trim();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-2">
        <button type="button" onClick={() => changeDraft({ id: null, name: "", subject: "", html: STARTER_HTML })} className={primaryClass}>
          {t.newTemplate}
        </button>
        <TemplateList
          templates={templates}
          selectedId={draft ? null : selected?.id}
          onSelect={(id) => {
            setSelectedId(id);
            changeDraft(null);
          }}
        />
      </aside>

      {draft ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3">
            <label className={fichaLabelClass}>
              {t.templateName}
              <input value={draft.name} onChange={(event) => changeDraft({ ...draft, name: event.target.value })} required maxLength={80} className={fichaInputClass} />
              <FieldError />
            </label>
            <label className={fichaLabelClass}>
              {t.subject}
              <input value={draft.subject} onChange={(event) => changeDraft({ ...draft, subject: event.target.value })} required maxLength={150} className={fichaInputClass} />
              <FieldError />
            </label>
            <label className={fichaLabelClass}>
              {t.templateHtml}
              <textarea
                value={draft.html}
                onChange={(event) => changeDraft({ ...draft, html: event.target.value })}
                required
                maxLength={50000}
                rows={16}
                spellCheck={false}
                className={`${fichaInputClass} font-mono text-body-sm`}
              />
              <FieldError />
            </label>
            <p className="text-body-sm text-on-surface-variant">{t.placeholders}</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => changeDraft(null)} className={secondaryClass}>
                {t.cancel}
              </button>
              <button type="button" onClick={() => void save()} disabled={saving || incomplete} className={primaryClass}>
                {t.saveTemplate}
              </button>
            </div>
          </div>
          <MailPreview subject={draft.subject} html={draft.html} title={t.preview} />
        </div>
      ) : selected ? (
        <div className="flex min-w-0 flex-col gap-3">
          <MailPreview subject={selected.subject} html={selected.html} title={t.preview} />
          {selected.code === "mejora" ? <p className="text-body-sm text-on-surface-variant">{t.systemTemplate}</p> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {selected.code === "mejora" ? null : (
              <button type="button" onClick={() => setToDelete(selected)} className={secondaryClass}>
                {t.deleteTemplate}
              </button>
            )}
            <button type="button" onClick={() => changeDraft({ id: selected.id, name: selected.name, subject: selected.subject, html: selected.html })} className={primaryClass}>
              {t.editTemplate}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-body-md text-on-surface-variant">{t.noTemplates}</p>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        icon="delete"
        title={t.deleteTemplate}
        message={t.deleteConfirm.replace("{name}", toDelete?.name ?? "")}
        confirmLabel={t.deleteTemplate}
        onConfirm={() => toDelete && void remove(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
