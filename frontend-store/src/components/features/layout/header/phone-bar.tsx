import Logo from "./logo";
import MobileSearch from "./mobile-search";
import PhoneAccount from "./phone-account";

/*
 * Phones only (below md): their own navy bar. The logo at the start (right in Arabic); at the end search, then
 * the account at the edge ("Log in" when signed out, the customer initial when signed in). The page links,
 * language and light/dark have their own rows on phones, so there is no menu.
 */
export default function PhoneBar() {
  return (
    <div className="container-page flex items-center justify-between gap-2 bg-navy py-2.5 max-[359px]:px-3 md:hidden dark:bg-surface">
      <Logo />
      <div className="flex items-center gap-1.5">
        <MobileSearch />
        <PhoneAccount />
      </div>
    </div>
  );
}
