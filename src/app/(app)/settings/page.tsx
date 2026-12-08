import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/db/profiles";
import { DisplayNameForm } from "./DisplayNameForm";
import { NotificationToggle } from "@/components/settings/NotificationToggle";
import { ThemePicker } from "@/components/settings/ThemePicker";
import { cookies } from "next/headers";
import { THEME_COOKIE, resolveTheme } from "@/lib/themes";
import { getReigning } from "@/lib/db/reigning";

/**
 * Manager settings: display name and per-device push notifications. The app
 * shell links here from the signed-in user's name in the top nav, and
 * first-time sign-ins are routed here (?welcome=1) by the OAuth callback so
 * they can pick a name before diving in.
 */
export default async function SettingsPage({
  searchParams,
}: {
  searchParams: { welcome?: string };
}) {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");

  // Without VAPID keys nothing can be sent, so the toggle is hidden rather
  // than offering a switch that silently does nothing.
  const theme = resolveTheme((await cookies()).get(THEME_COOKIE)?.value);
  const reigning = await getReigning();
  const lockedLastPlace = reigning.lastPlaceIds.has(profile.id)
    ? (reigning.stage?.name ?? "last week")
    : null;

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ?? "";

  return (
    <div className="max-w-md mx-auto w-full flex flex-col gap-6">
      <DisplayNameForm
        initialName={profile.display_name ?? ""}
        welcome={searchParams.welcome === "1"}
      />
      <ThemePicker initialTheme={theme} lockedLastPlace={lockedLastPlace} />
      {vapidPublicKey ? (
        <NotificationToggle vapidPublicKey={vapidPublicKey} />
      ) : null}
    </div>
  );
}
