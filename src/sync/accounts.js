// Konto → Person: Wer sich anmeldet, ist damit auch als Person bekannt (Audit 2.5).
// Die Konto-IDs (UIDs) aus Firebase stehen auch in firestore.rules. Ein unbekanntes Konto
// bekommt keine Person; dann fragt die App wie bisher «Wer bist du?».
export const ACCOUNTS = {
  eB5m58SyUhhiOZcY2f2Qtw7ILxh1: 'p_yz', // Yannic
  M2zcmearP2hOsC1HpIbA2s1JMe12: 'p_pg', // Paloma
};

export function personForUid(uid, accounts = ACCOUNTS) {
  return (uid && Object.prototype.hasOwnProperty.call(accounts, uid) && accounts[uid]) || null;
}
