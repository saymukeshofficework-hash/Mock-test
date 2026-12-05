import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { CA_REMINDER } from "@/lib/config";
import { tr } from "@/lib/i18n";
import { useSettings, type Lang } from "@/store/settings";
import { listAttempts } from "./attempts";
import { upcomingExams } from "./exams";

/**
 * Local reminders only. Remote push (FCM) needs a Firebase google-services.json that is not in
 * the repo yet, so nothing here pretends to be a server push. See docs/BLOCKERS.md.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

async function ensureChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", { name: "Reminders", importance: Notifications.AndroidImportance.DEFAULT });
  }
}

/** Asks the phone for permission (call only after telling the student why). */
export async function ensurePermission(): Promise<boolean> {
  await ensureChannel();
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}
/** Whether notifications are allowed now, without asking. */
export async function hasPermission(): Promise<boolean> {
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return false;
  }
}
/** Whether the phone would still show the system permission dialog. */
export async function canAskPermission(): Promise<boolean> {
  try {
    const p = await Notifications.getPermissionsAsync();
    return !p.granted && p.canAskAgain;
  } catch {
    return false;
  }
}

/** 32: a reminder that would fall between 10 PM and 8 AM is moved to 8 AM. */
export function outsideQuietHours(at: Date): Date {
  const d = new Date(at);
  const h = d.getHours();
  if (h >= 22) { d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); }
  else if (h < 8) d.setHours(8, 0, 0, 0);
  return d;
}

/** 05:00 Asia/Kolkata (UTC+5:30) expressed in the device's own time zone. */
export function istToLocal(hour: number, minute: number, now = new Date()): { hour: number; minute: number } {
  const utcMin = hour * 60 + minute - 330;
  const localMin = (((utcMin - now.getTimezoneOffset()) % 1440) + 1440) % 1440;
  return { hour: Math.floor(localMin / 60), minute: localMin % 60 };
}

export type NotifPrefs = { dailyCA: boolean; studyReminder: boolean; examReminders: boolean; incompleteTest: boolean };

// 70: one rebuild at a time, so two quick calls can't schedule the daily reminder twice.
let chain: Promise<void> = Promise.resolve();
/** Rebuilds every scheduled reminder from the current preferences (never asks for permission). */
export function syncReminders(prefs: NotifPrefs, lang: Lang, hasIncomplete: boolean): Promise<void> {
  const run = chain.then(() => doSync(prefs, lang, hasIncomplete));
  chain = run.catch(() => undefined);
  return run;
}
async function doSync(prefs: NotifPrefs, lang: Lang, hasIncomplete: boolean) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(prefs.dailyCA || prefs.studyReminder || prefs.examReminders || prefs.incompleteTest)) return;
  if (!(await hasPermission())) return;
  await ensureChannel();
  const channelId = "reminders";
  if (prefs.dailyCA) {
    const t = istToLocal(CA_REMINDER.hour, CA_REMINDER.minute);
    await Notifications.scheduleNotificationAsync({
      content: { title: tr(lang, "todayCA"), body: tr(lang, "caReminderBody"), data: { url: "/current-affairs" } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.hour, minute: t.minute, channelId },
    });
  }
  if (prefs.studyReminder) {
    await Notifications.scheduleNotificationAsync({
      content: { title: tr(lang, "dailyGoal"), body: tr(lang, "studyReminderBody"), data: { url: "/" } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 19, minute: 0, channelId },
    });
  }
  if (prefs.incompleteTest && hasIncomplete) {
    await Notifications.scheduleNotificationAsync({
      content: { title: tr(lang, "continueTest"), body: tr(lang, "incompleteReminderBody"), data: { url: "/my-tests" } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: outsideQuietHours(new Date(Date.now() + 6 * 3600 * 1000)), channelId },
    });
  }
  if (prefs.examReminders) {
    // One reminder 3 days before, at 09:00, for exams with a confirmed date only.
    for (const e of upcomingExams().filter((x) => x.status === "CONFIRMED")) {
      const at = new Date(`${e.date}T09:00:00`);
      at.setDate(at.getDate() - 3);
      if (at.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: lang === "hi" ? e.exam.name.hi : e.exam.name.en, body: tr(lang, "examReminderBody"), data: { url: `/exam-info/${e.exam.id}` } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId },
      });
    }
  }
}

/** 26: logout stops every reminder. */
export async function cancelAllReminders() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // notifications unavailable
  }
}

/** Reschedules reminders from saved settings: on app start and when the app comes back, so the
 *  switches that show ON really schedule something, and the text follows the chosen language. */
export async function resyncReminders(prefs: NotifPrefs, lang: Lang, hasIncomplete: boolean) {
  try {
    await syncReminders(prefs, lang, hasIncomplete);
  } catch {
    // notifications unavailable: nothing to do
  }
}

/** Rebuilds reminders for this account from saved settings and its unfinished tests
 *  (app start, back to the front, language change, after a submit or a removed attempt). */
export async function resyncFor(uid: string) {
  if (!useSettings.persist.hasHydrated()) await new Promise<void>((r) => { const un = useSettings.persist.onFinishHydration(() => { un(); r(); }); });
  const st = useSettings.getState();
  const incomplete = (await listAttempts(uid, "in_progress").catch(() => [])).length > 0;
  await resyncReminders(st.notif, st.lang, incomplete);
}
