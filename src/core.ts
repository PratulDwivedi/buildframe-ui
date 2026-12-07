// Plain functions with no React and no browser: safe in server components, route handlers and export routes.
export * from "./data/list";
export { brandCss, readableOn, isHex, type BrandColours } from "./lib/brand";
export { inviteDoor, isInviteClosed, INVITE_CLOSED, type Invitation, type InviteBlock, type InviteClosedDoor, type InviteDoor, type InviteStatus } from "./auth/invite";
export { safeNext, authMessage, signInErrorText, AUTH_MESSAGES, type AuthMessageCode } from "./auth/messages";
export * from "./dashboard/series";
export { domainStatus, type DnsRecord, type DomainStatus } from "./domains/status";
export { CATEGORY_COUNT, categoryOf, categoryStyle } from "./lib/category";
export { themeInitScript, type ThemeDefault } from "./theme/init";
export { APPEARANCE_MODES, appearanceErrors, brandFromAppearance, emptyAppearance, isAppearanceMode, type AppearanceMode, type AppearanceValue } from "./site/appearance";
export { initials, type AvatarUser } from "./people/initials";
export { LINK_LIMITS, SOCIAL_NETWORKS, cleanFooter, cleanLinks, emptyFooter, footerErrors, hrefError, menuErrors, socialUrlError, type FooterGroup, type FooterValue, type NavLink, type SocialLink, type SocialNetwork } from "./site/links";
export { WA_TEXT_MAX } from "./site/links";
export { DEFAULT_LINK_POLICY, linkPolicy, linkProps, type LinkPolicy, type LinkPolicyOptions } from "./site/link-policy";
export { trafficContext, browserTrafficContext, postTraffic, type TrafficEnv, type TrafficContext, type TrafficKeys } from "./traffic/client";
export { parseDate, parseTime, formatDateText, formatTimeText, todayIn, type DateFormat, type TimeFormat } from "./datetime/parse";
export { makeDateFormatter, type DateFormatter, type DateFormatSettings, type DateInputValue } from "./datetime/format";
export { answerHeaders, makeFileUrls, parseFilePath, safeRange, storageUrl, type FileAddress, type FileUrlOptions, type FileUrls } from "./files/address";
export { GREETING_MAX, greetingError, whatsappUrl } from "./lib/whatsapp";
