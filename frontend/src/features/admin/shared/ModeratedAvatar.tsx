import { AccountAvatar } from "@/features/admin/shared/AccountAvatar";
import { DeletePhotoButton } from "@/features/admin/shared/DeletePhotoButton";

type ModeratedAvatarProps = {
  name: string;
  userId: number;
  photoUrl: string | null;
  onDeleted: () => void;
};

/** Foto de perfil en la ficha del admin, con la opción de retirarla. */
export function ModeratedAvatar({ name, userId, photoUrl, onDeleted }: ModeratedAvatarProps) {
  return (
    <div className="flex flex-col items-center gap-1 sm:col-span-2">
      <AccountAvatar name={name} photoUrl={photoUrl} className="size-24 text-headline-sm" />
      {photoUrl ? <DeletePhotoButton path={`/media/admin/users/${userId}/avatar`} owner={name} onDeleted={onDeleted} /> : null}
    </div>
  );
}
