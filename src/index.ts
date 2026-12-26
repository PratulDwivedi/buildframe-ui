// Primitives
export { Button, ButtonLink, IconButton, buttonClass, type ButtonSize, type ButtonVariant } from "./primitives/Button";
export { Input, Textarea, Label, Field, FormError, FormNotice, Checkbox, inputClass } from "./primitives/Field";
export { FormRefusal } from "./primitives/FormRefusal";
export { StatusPill, Skeleton, EmptyState, Card, type Tone } from "./primitives/Status";
export { ProgressBar, type ProgressTone } from "./primitives/Progress";
export { RowsEditor, type RowColumn } from "./primitives/RowsEditor";
export { PhotoList, type PhotoItem } from "./files/PhotoList";
export { SitePicture } from "./files/SitePicture";
export { prepareImage, PHOTO_TYPES, PHOTO_MAX_BYTES } from "./files/prepare";
export { EditableCards } from "./lists/EditableCards";

// People
export { Avatar, AvatarStack, type AvatarSize } from "./people/Avatar";
export type { AvatarUser } from "./people/initials";
export { ContactButtons } from "./people/ContactButtons";
export { WhatsAppIcon } from "./people/WhatsAppIcon";

// Tabs and feeds
export { Tabs, TabPanels, type TabItem } from "./nav/Tabs";
export { ListPager } from "./nav/ListPager";
export { SiteDrawer, type DrawerRow } from "./nav/SiteDrawer";
export { Breadcrumbs, type Crumb } from "./nav/Breadcrumbs";
export { SiteTabBar, type SiteTab } from "./nav/SiteTabBar";
export { Feed, type FeedItem } from "./feed/Feed";

// Dropdowns
export { Combobox, type ComboOption, type ComboSize } from "./combobox/Combobox";
export { MultiCombobox } from "./combobox/MultiCombobox";

// Dates and times (never the native date inputs: they show the device's format, not the organisation's)
export { DateField, TimeField, DateTimeField, type DateInputProps } from "./datetime/fields";
export { DateFormatProvider, useDateSettings, useDateFormat, type DateSettings } from "./datetime/context";
export { makeDateFormatter, type DateFormatter, type DateFormatSettings, type DateInputValue } from "./datetime/format";
export { parseDate, parseTime, formatDateText, formatTimeText, todayIn, type DateFormat, type TimeFormat } from "./datetime/parse";

// Overlays
export { SlideOver, SlideOverForm, type SlideOverWidth } from "./overlay/SlideOver";
export { ConfirmDialog, useConfirm, type ConfirmOptions, type ConfirmTone } from "./overlay/ConfirmDialog";
export { Popover, MenuItem, MenuLabel, MenuSeparator, menuItemClass } from "./overlay/Menu";

// Lists
export { DataTable, filterParams, type DataColumn, type DataFilter, type DataTableProps } from "./data/DataTable";
export { MoreMenu, RefreshButton, type MoreItem } from "./data/toolbar";
export { useListUrl } from "./data/useListUrl";
export { downloadText, downloadCsv } from "./data/download";
export * from "./data/list";
export type { ViewPrefs, SavedView, Density, Layout } from "./data/prefs";

// Dashboards
export { StatTile, StatRow, DashCard, Change, BarSeries, ShareBars, PeriodSwitch, type StatTone, type StatSubTone, type StatLayout, type BarKey } from "./dashboard/Stats";
export { periodChange, bucketSeries, pickPeriod, type PeriodChange, type SeriesPoint } from "./dashboard/series";
export { PeriodBar, CountBars, HeatMap } from "./dashboard/ReportParts";
export { dayIn, PERIODS, parsePeriod, periodHref, dayLong, rateText, tileText, heatGrid, hourText, WEEKDAYS, type Period, type Figure } from "./dashboard/report";

// Plan and usage card
export { PlanCard } from "./plan/PlanCard";
export { PLAN_STATUS, planMeters, planNote, showPlanCard, sizeLabel, storageRefusal, trialDaysText, type PlanMeter, type PlanMeterRow, type PlanNotes, type PlanUsage } from "./plan/plan";

// Customer domains
export { DnsRecords } from "./domains/DnsRecords";
export { DomainsCard, DOMAINS_URL, mayOpenDomains } from "./domains/DomainsCard";
export { domainStatus, type DnsRecord, type DomainStatus } from "./domains/status";

// Help panel (the "?" at the right end of a page header)
export { PageHelp } from "./help/PageHelp";
export { HelpSection, HelpSteps } from "./help/sections";

// Shell
export { PageHeaderProvider, PageHeader, PageActions, BottomActions, usePageHeader, usePageActionsSlot, useHasPageHeader, type PageHeaderValue } from "./shell/page-header";

export { SearchFields, SEARCH_LIMITS, type SearchWords } from "./site/SearchFields";
export { PageSaveAction } from "./shell/PageSaveAction";
/** The few-seconds "Saved" that `PageSaveAction` shows (`saved`). */
export { useFlash } from "./lib/useFlash";
/** After a refused submit: scrolls to and focuses the first field marked invalid. */
export { focusFirstInvalid, useFocusInvalid } from "./lib/useFocusInvalid";
/** A refused save keeps what was typed; React empties the form otherwise. */
export { useKeepTyped } from "./lib/useKeepTyped";
export { NavProgressProvider, LinkPending, useNavProgress } from "./shell/NavProgress";

// Theming
export { brandCss, readableOn, isHex, type BrandColours } from "./lib/brand";
export { CATEGORY_COUNT, categoryOf, categoryStyle } from "./lib/category";
export { useThemeToggle } from "./theme/useThemeToggle";
export { ThemeOnMount } from "./theme/ThemeOnMount";
export { themeInitScript } from "./theme/init";
export { cn } from "./lib/cn";
export { AppShell, ProfileMenu, useSidebar, activeHref, initials, type NavGroup, type NavItem, type ProfileLink, type ShellUser } from "./shell/AppShell";
export { SignOutButton } from "./shell/SignOutButton";
export { StaffBanner, type StaffBannerSession, type StaffBannerLink } from "./shell/StaffBanner";

// Auth (signed-out pages)
export { AuthShell, AuthLink, GoogleButton, CheckEmail, type GoogleStart } from "./auth/AuthShell";
export {
  SignInForm,
  ForgotPasswordForm,
  ResetPasswordForm,
  ChangePasswordForm,
  SignUpForm,
  passwordProblem,
  MIN_PASSWORD,
  type AuthResult,
  type SignUpValues,
  type SignUpResult,
} from "./auth/forms";
export { InviteNewAccountForm, InviteAcceptButton } from "./auth/InviteForms";
export { inviteDoor, isInviteClosed, INVITE_CLOSED, type Invitation, type InviteBlock, type InviteClosedDoor, type InviteDoor, type InviteStatus } from "./auth/invite";
export { safeNext, authMessage, signInErrorText, AUTH_MESSAGES, type AuthMessageCode } from "./auth/messages";
