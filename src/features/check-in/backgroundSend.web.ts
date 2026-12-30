/** Browsers cannot send after the page is closed, so scans go out when it is next open. */
export async function setBackgroundSend(_needed: boolean): Promise<void> {}
