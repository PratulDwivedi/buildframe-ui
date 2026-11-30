"use client";

import * as React from "react";
import { makeDateFormatter } from "./format";

export interface DateSettings {
  /** The organisation's formats (tenants.date_format and time_format). */
  dateFormat?: string;
  timeFormat?: string;
  /** Decides what "today" is, e.g. "Asia/Kolkata". The device's zone when not given. */
  timeZone?: string;
}

const Context = React.createContext<DateSettings>({});

/** Put once around a signed-in area, so no date field has to be told the formats. */
export function DateFormatProvider({ children, dateFormat, timeFormat, timeZone }: DateSettings & { children: React.ReactNode }) {
  const value = React.useMemo(() => ({ dateFormat, timeFormat, timeZone }), [dateFormat, timeFormat, timeZone]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useDateSettings = () => React.useContext(Context);

/** `const f = useDateFormat(); f.date(iso)`: printed dates in the same formats the fields use. */
export function useDateFormat() {
  const { dateFormat, timeFormat, timeZone } = useDateSettings();
  return React.useMemo(() => makeDateFormatter({ dateFormat, timeFormat, timeZone }), [dateFormat, timeFormat, timeZone]);
}
