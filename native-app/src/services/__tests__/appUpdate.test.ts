import { checkUpdate, dismissUpdate, parseUpdate } from "../appUpdate";

const mockBox = new Map<string, string>();
jest.mock("@react-native-async-storage/async-storage", () => ({ getItem: async (k: string) => mockBox.get(k) ?? null, setItem: async (k: string, v: string) => { mockBox.set(k, v); } }));
jest.mock("expo-constants", () => ({ __esModule: true, default: { expoConfig: { extra: { versionCode: 15 } } } }));
let mockReply: () => Promise<unknown>;
jest.mock("@/lib/net", () => ({ timedFetch: () => mockReply() }));

const file = { versionCode: 16, version: "2.0.12", sections: [{ title: { en: "New" }, items: [{ en: "a" }] }] };

test("only a newer version is offered", () => {
  expect(parseUpdate(file, 15)?.version).toBe("2.0.12");
  expect(parseUpdate(file, 16)).toBeNull();
  expect(parseUpdate(file, 0)).toBeNull();
  expect(parseUpdate({ versionCode: "16" }, 15)).toBeNull();
  expect(parseUpdate({ ...file, sections: "x" }, 15)?.sections).toEqual([]);
});

test("no file or no internet shows nothing; ✕ hides it for a day", async () => {
  mockReply = async () => ({ ok: false });
  expect(await checkUpdate()).toBeNull();
  mockReply = async () => { throw new Error("offline"); };
  expect(await checkUpdate()).toBeNull();
  mockReply = async () => ({ ok: true, json: async () => file });
  expect((await checkUpdate())?.versionCode).toBe(16);
  await dismissUpdate(16);
  expect(await checkUpdate()).toBeNull();
  mockBox.set("tth-update-dismissed", JSON.stringify({ code: 16, at: Date.now() - 25 * 3600 * 1000 }));
  expect((await checkUpdate())?.versionCode).toBe(16);
});
