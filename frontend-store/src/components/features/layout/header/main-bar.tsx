import HeaderActions from "./header-actions";
import Logo from "./logo";
import MobileSearch from "./mobile-search";
import PCSearch from "./pc-search";

/*
 * The navy bar from md (phones have their own PhoneBar): logo | search | actions.
 *  - Tablets: logo, then the search icon and the actions at the end.
 *  - From lg the search field sits between them; it is the part that shrinks (min-w-0), so the logo and the actions
 *    never get pushed off the screen at any width.
 */
export default function MainBar() {
  return (
    <div className="hidden w-full bg-navy md:block dark:bg-surface">
      <div className="container-page flex items-center gap-2 py-3 max-[359px]:px-3 min-[360px]:gap-3 lg:gap-6 lg:py-4">
        <div className="flex-none">
          <Logo />
        </div>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <div className="w-full max-w-[34rem] min-w-0">
            <PCSearch />
          </div>
        </div>

        <div className="ms-auto flex flex-none items-center gap-1.5 sm:gap-2.5 lg:ms-0">
          <MobileSearch />
          <HeaderActions />
        </div>
      </div>
    </div>
  );
}
