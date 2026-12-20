export class AccountProfileDto {
  id!: number;
  email!: string;
  nombre!: string;
  apellidos!: string;
  telefono!: string | null;
  provincia!: string | null;
  /** Solo tras cambiar el correo: el token anterior queda revocado y este lo sustituye. */
  access_token?: string;
  fotoUrl!: string | null;
  languageId!: number | null;
  primerLogin!: boolean;
  createdAt!: Date;
  roles!: string[];
}
