"use client";

import { useCallback, useState } from "react";
import { FavoriteHeartIcon } from "@/components/ui/FavoriteHeartIcon";
import { toggleFavoriteBufete, setPendingFavoriteBufeteId } from "@/features/bufetes/bufete-favorites";
import { toastService } from "@/lib/toast.service";

export type FavoriteToggleMessages = {
  addedToast: string;
  removedToast: string;
  confirmTitle: string;
  confirmMessage: string;
  confirmLabel: string;
};

type UseBufeteFavoriteToggleOptions = {
  favoriteIds: number[];
  setFavoriteIds: (ids: number[]) => void;
  clienteLoggedIn: boolean;
  onRequireLogin: () => void;
  messages: FavoriteToggleMessages;
  onRemoved?: (id: number) => void;
};

/** Añadir favorito → toast success; quitar → modal de confirmación y luego toast success. */
export function useBufeteFavoriteToggle({
  favoriteIds,
  setFavoriteIds,
  clienteLoggedIn,
  onRequireLogin,
  messages,
  onRemoved,
}: UseBufeteFavoriteToggleOptions) {
  const [pendingRemoveId, setPendingRemoveId] = useState<number | null>(null);

  const requestToggle = useCallback(
    (id: number) => {
      if (!clienteLoggedIn) {
        setPendingFavoriteBufeteId(id);
        onRequireLogin();
        return;
      }
      if (favoriteIds.includes(id)) {
        setPendingRemoveId(id);
        return;
      }
      const { ids, added } = toggleFavoriteBufete(id);
      setFavoriteIds(ids);
      if (added) {
        toastService.success(messages.addedToast, {
          icon: <FavoriteHeartIcon filled className="size-5 shrink-0 text-error" />,
        });
      }
    },
    [clienteLoggedIn, favoriteIds, messages.addedToast, onRequireLogin, setFavoriteIds],
  );

  const requestRemove = useCallback(
    (id: number) => {
      if (!clienteLoggedIn) {
        onRequireLogin();
        return;
      }
      setPendingRemoveId(id);
    },
    [clienteLoggedIn, onRequireLogin],
  );

  const confirmRemove = useCallback(() => {
    if (pendingRemoveId == null) return;
    const id = pendingRemoveId;
    const wasFavorite = favoriteIds.includes(id);
    const { ids, added } = toggleFavoriteBufete(id);
    if (wasFavorite && !added) {
      setFavoriteIds(ids);
      onRemoved?.(id);
      toastService.success(messages.removedToast);
    }
    setPendingRemoveId(null);
  }, [favoriteIds, messages.removedToast, onRemoved, pendingRemoveId, setFavoriteIds]);

  const cancelRemove = useCallback(() => {
    setPendingRemoveId(null);
  }, []);

  return {
    requestToggle,
    requestRemove,
    pendingRemoveId,
    confirmRemove,
    cancelRemove,
    confirmDialogProps: {
      open: pendingRemoveId != null,
      title: messages.confirmTitle,
      message: messages.confirmMessage,
      confirmLabel: messages.confirmLabel,
      onConfirm: confirmRemove,
      onCancel: cancelRemove,
    },
  };
}
