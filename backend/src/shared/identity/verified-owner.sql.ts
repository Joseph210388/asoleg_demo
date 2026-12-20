// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/**
 * Cierto si el titular del despacho (alias de law_firms) no es un abogado sin verificar. Se deriva
 * en cada consulta en vez de guardarse: al quitar la verificación el despacho deja de publicarse
 * y al devolverla vuelve solo. Un despacho sin abogado titular no depende de nadie.
 */
export const ownerVerifiedSql = (firm: string): string => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};
