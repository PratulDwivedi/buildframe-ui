/** A page of this app, which the router can open: not another site, and not an address with a query or hash (a form already on the page would not read it). */
export const isAppPath = (href: string): boolean => /^\/(?!\/)[^?#]*$/.test(href);
