"use client";

import { AccountMenu } from "@/components/ui/AccountMenu";
import { useAdminPanel } from "@/features/admin/layout/AdminPanelContext";
import { getAdminToken } from "@/features/auth/admin/admin-session";
import { PrivateMediaImage } from "@/features/media/PrivateMediaImage";
import { useI18n } from "@/i18n/I18nProvider";

type AdminProfileMenuProps = {
  avatarLabel: string;
  avatarUrl?: string | null;
  avatarCacheKey?: number;
};

export function AdminProfileMenu({
  avatarLabel,
  avatarUrl,
  avatarCacheKey = 0,
}: AdminProfileMenuProps) {
  const { openAccount, logout } = useAdminPanel();
  const { dictionary } = useI18n();
  const { admin } = dictionary;

  return (
    <AccountMenu
      avatar={
        avatarUrl ? (
          <PrivateMediaImage
            mediaUrl={avatarUrl}
            getToken={getAdminToken}
            cacheKey={avatarCacheKey}
            className="h-full w-full object-cover"
            fallback={avatarLabel}
          />
        ) : (
          avatarLabel
        )
      }
      avatarClassName="h-10 w-10 bg-primary-container text-on-primary hover:opacity-90"
      labels={{ menu: admin.accountMenu, profile: admin.myProfile, language: admin.language, logout: admin.signOut }}
      onProfile={openAccount}
      onLogout={logout}
    />
  );
}
