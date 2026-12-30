// Someone who opens the poster's link before signing in still gets to check in
// afterwards. Kept in memory only, so an old link never comes back later.
let waitingCode: string | null = null;

export const deskLink = () => waitingCode;
export function setDeskLink(code: string | null) {
  waitingCode = code;
}
