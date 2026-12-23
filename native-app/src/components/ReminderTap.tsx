import { useEffect } from "react";
import { router, usePathname } from "expo-router";
import * as Notifications from "expo-notifications";

let handledTap: string | null = null;

/**
 * Tapping a reminder opens the page it is about (current affairs, My Tests, home).
 * 23: each tap opens the page once, and never on top of a running test.
 * Kept apart from the root layout, so changing page does not redraw the whole app.
 */
export function ReminderTap() {
  const lastTap = Notifications.useLastNotificationResponse();
  const pathname = usePathname();
  useEffect(() => {
    if (!lastTap) return;
    const id = `${lastTap.notification.request.identifier}|${lastTap.notification.date}`;
    if (handledTap === id) return;
    handledTap = id;
    const url = lastTap.notification.request.content.data?.url;
    if (pathname.startsWith("/test/")) return;
    if (typeof url === "string" && url.startsWith("/")) router.push(url as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastTap]);
  return null;
}
