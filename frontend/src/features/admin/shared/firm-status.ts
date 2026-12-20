/** Estado de un despacho tal como lo ve el administrador: el bloqueo por plan manda sobre la verificación. */
export function firmStatus(t: Record<string, string>, verified: boolean, locked: boolean, deactivated = false) {
  if (locked) return { label: t.statusLocked, icon: "lock", published: false };
  if (deactivated) return { label: t.statusDeactivated, icon: "visibility_off", published: false };
  if (verified) return { label: t.statusPublished, icon: "verified", published: true };
  return { label: t.statusUnverified, icon: "schedule", published: false };
}
