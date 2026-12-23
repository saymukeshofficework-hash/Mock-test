/* Opening the app with a saved login: no waiting for the internet, no surprise logout. */
type Cb = (event: string, session: unknown) => void;
const saved = { access_token: "a", refresh_token: "r", user: { id: "u1" } };
let mockCb: Cb = () => undefined;
let mockStored: unknown = null;
let mockGetSession: () => Promise<{ data: { session: unknown } }>;
const mockBox = new Map<string, string>();

jest.mock("react-native", () => ({ AppState: { addEventListener: () => ({ remove: () => undefined }) } }));
jest.mock("@/lib/supabase", () => ({
  savedSession: async () => mockStored,
  supabase: { auth: { onAuthStateChange: (f: Cb) => { mockCb = f; }, getSession: () => mockGetSession(), signOut: async () => undefined } },
}));
jest.mock("@/lib/secureSessionStorage", () => ({
  secureSessionStorage: { getItem: async (k: string) => mockBox.get(k) ?? null, setItem: async (k: string, v: string) => { mockBox.set(k, v); }, removeItem: async (k: string) => { mockBox.delete(k); } },
}));
const mockGetProfile = jest.fn();
jest.mock("@/services/auth", () => ({ getProfile: () => mockGetProfile(), syncWebsitePurchases: async () => undefined }));
jest.mock("@/services/db", () => ({ wipeUser: async () => undefined }));
jest.mock("@/services/hub", () => ({ clearSeriesTokens: async () => undefined }));
jest.mock("@/services/offline", () => ({ dropOfflineKey: async () => undefined }));
jest.mock("@/services/notifications", () => ({ cancelAllReminders: async () => undefined }));

const tick = () => new Promise((r) => setTimeout(r, 5));
const load = () => { let m!: typeof import("../auth"); jest.isolateModules(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  m = require("../auth");
}); return m.useAuth; };

beforeEach(() => { mockBox.clear(); mockStored = null; mockGetProfile.mockReset().mockRejectedValue(new Error("network")); });

it("opens at once with the saved login and tests while the network is still waiting", async () => {
  mockStored = saved;
  mockBox.set("profile-u1", JSON.stringify({ purchased_tests: ["t1"] }));
  mockGetSession = () => new Promise(() => undefined);
  const useAuth = load();
  void useAuth.getState().init();
  await tick();
  expect(useAuth.getState()).toMatchObject({ ready: true, session: saved, profile: { purchased_tests: ["t1"] } });
});

it("stays signed in when there is no internet to refresh an old login", async () => {
  mockStored = saved;
  mockGetSession = async () => ({ data: { session: null } });
  const useAuth = load();
  await useAuth.getState().init();
  mockCb("INITIAL_SESSION", null);
  await tick();
  expect(useAuth.getState().session).toEqual(saved);
});

it("goes to login when the server ended the login", async () => {
  mockStored = saved;
  mockGetSession = async () => { mockStored = null; return { data: { session: null } }; };
  const useAuth = load();
  await useAuth.getState().init();
  expect(useAuth.getState()).toMatchObject({ ready: true, session: null });
  mockCb("SIGNED_OUT", null);
  expect(useAuth.getState().profile).toBeNull();
});

it("keeps the known tests when the server returns no profile, and clears them on logout", async () => {
  mockStored = saved;
  mockBox.set("profile-u1", JSON.stringify({ purchased_tests: ["t1"] }));
  mockGetProfile.mockResolvedValue(null);
  mockGetSession = async () => ({ data: { session: saved } });
  const useAuth = load();
  await useAuth.getState().init();
  await tick();
  expect(useAuth.getState().profile).toEqual({ purchased_tests: ["t1"] });
  await useAuth.getState().logout();
  expect(mockBox.size).toBe(0);
  expect(useAuth.getState().session).toBeNull();
});
