"use client";

import { BadgeCheck, CircleHelp, Gamepad2, Pencil, Trash2, UserX } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ds/button";
import { RadioCardGroup } from "@/components/ds/choice";
import { KeyValue } from "@/components/ds/display";

/**
 * Player-account compositions around the approved Player ID / Server ID inputs (not redesigned here).
 * Rules: a player name is shown only when the provider returned it for this ID (Order.playerName); identifiers
 * are always LTR and keep their leading zeros (they are strings, never numbers).
 */

export type GameAccount = {
  id: string;
  game: string;
  playerId: string;
  serverId?: string;
  serverName?: string;
  /** Only when a provider lookup confirmed it. */
  playerName?: string;
  /** Your own label for the account ("Main", "Brother"). */
  nickname?: string;
};

export type Verification = "verified" | "unsupported" | "notfound";

/** One identifier, isolated and LTR, in a quiet mono-spaced chip. */
export function IdValue({ label, value }: { label: string; value: string }) {
  return (
    <span className="cm-idval">
      <span className="cm-idval__label">{label}</span>
      <bdi dir="ltr" className="cm-idval__value">
        {value}
      </bdi>
    </span>
  );
}

/** The account the top-up will go to, with what we actually know about it. */
export function AccountSummary({ account, state, texts }: { account: GameAccount; state: Verification; texts: { playerId: string; server: string; verified: string; unsupported: string; notfound: string } }) {
  const Icon = state === "verified" ? BadgeCheck : state === "notfound" ? UserX : CircleHelp;
  return (
    <div className="cm-acct" data-state={state}>
      <span className="cm-acct__icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="cm-acct__text">
        {state === "verified" && account.playerName ? (
          <strong className="cm-acct__name">
            <bdi>{account.playerName}</bdi>
          </strong>
        ) : null}
        <span className="cm-acct__ids">
          <IdValue label={texts.playerId} value={account.playerId} />
          {account.serverId ? <IdValue label={texts.server} value={account.serverName ? `${account.serverName} · ${account.serverId}` : account.serverId} /> : null}
        </span>
        <span className="cm-acct__status">{state === "verified" ? texts.verified : state === "notfound" ? texts.notfound : texts.unsupported}</span>
      </div>
    </div>
  );
}

/** Saved account as a card, with edit and delete next to it. */
export function SavedAccountCard({ account, texts, actions = true }: { account: GameAccount; texts: { playerId: string; server: string; edit: string; remove: string }; actions?: boolean }) {
  return (
    <article className="cm-saved">
      <span className="cm-saved__icon" aria-hidden="true">
        <Gamepad2 />
      </span>
      <div className="cm-saved__text">
        <strong dir="auto">{account.nickname ?? account.game}</strong>
        <span className="cm-saved__game">{account.game}</span>
        <IdValue label={texts.playerId} value={account.playerId} />
        {account.serverId ? <IdValue label={texts.server} value={account.serverId} /> : null}
      </div>
      {actions ? (
        <div className="cm-saved__actions">
          <IconButton label={`${texts.edit}: ${account.nickname ?? account.playerId}`} size="sm" variant="ghost">
            <Pencil aria-hidden="true" />
          </IconButton>
          <IconButton label={`${texts.remove}: ${account.nickname ?? account.playerId}`} size="sm" variant="ghost">
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      ) : null}
    </article>
  );
}

/** Saved account as a compact row (menus, sheets). */
export function SavedAccountRow({ account, trailing }: { account: GameAccount; trailing?: ReactNode }) {
  return (
    <div className="cm-savedrow">
      <Gamepad2 aria-hidden="true" />
      <span className="cm-savedrow__name" dir="auto">
        {account.nickname ?? account.game}
      </span>
      <bdi dir="ltr" className="cm-idval__value">
        {account.playerId}
        {account.serverId ? ` · ${account.serverId}` : ""}
      </bdi>
      {trailing}
    </div>
  );
}

/** Choose one of the saved accounts for this game, or a new one, with the approved radio cards. */
export function AccountSelector({ label, accounts, newLabel, newHint, defaultValue }: { label: string; accounts: GameAccount[]; newLabel: string; newHint: string; defaultValue?: string }) {
  return (
    <RadioCardGroup
      label={label}
      defaultValue={defaultValue}
      options={[
        ...accounts.map((a) => ({
          value: a.id,
          label: a.nickname ?? a.game,
          description: (
            <bdi dir="ltr">
              {a.playerId}
              {a.serverId ? ` · ${a.serverId}` : ""}
            </bdi>
          ),
          icon: <Gamepad2 aria-hidden="true" />,
        })),
        { value: "new", label: newLabel, description: newHint },
      ]}
    />
  );
}

/** Game account information block (what the order will use). */
export function GameAccountInfo({ rows }: { rows: { key: string; value: ReactNode }[] }) {
  return <KeyValue rows={rows.map((r) => ({ key: r.key, value: r.value }))} />;
}
