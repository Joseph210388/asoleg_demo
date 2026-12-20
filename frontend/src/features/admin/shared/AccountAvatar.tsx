import { getAdminToken } from "@/features/auth/admin/admin-session";
import { PrivateMediaImage } from "@/features/media/PrivateMediaImage";
import { getInitials } from "@/lib/get-initials";

type AccountAvatarProps = {
  name: string;
  photoUrl?: string | null;
  /** Tamaño del círculo */
  className?: string;
};

/** Foto de un abogado o cliente tal como la ve el admin; sin foto, sus iniciales. */
export function AccountAvatar({ name, photoUrl, className = "size-10" }: AccountAvatarProps) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-container font-semibold text-on-surface ${className}`}>
      <PrivateMediaImage mediaUrl={photoUrl} getToken={getAdminToken} className="size-full object-cover" fallback={getInitials(name)} />
    </span>
  );
}
