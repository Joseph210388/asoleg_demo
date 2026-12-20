export class AuthTokenDto {
  access_token!: string;
  token_type!: 'Bearer';
  expires_in!: number;
  primer_login!: boolean;
}
