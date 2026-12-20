// The body of the askdipper.com page: the jobs a data team does, the first three jobs' sections,
// each with a single picture of Dipper doing it, then what stays the brand's own.
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarClockIcon,
  CircleCheckIcon,
  DatabaseIcon,
  EyeOffIcon,
  HistoryIcon,
  type LucideIcon,
} from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "./cn.ts";
import { Pond } from "./pond.tsx";
import { useReducedMotion } from "./motion.ts";
import { JOBS, MOVERS, SOURCE_GROUPS, formatWholeMoney } from "./data.ts";
import {
  CARD,
  Figure,
  GitHubButton,
  H2,
  JobSection,
  LEDE,
  SPACE,
  WRAP,
  useAnchors,
} from "./parts.tsx";

/**
 * One job under a rule. On wide screens the five share rows, so every role, title and sentence
 * starts on the same line however the titles wrap.
 */
function Member({
  role,
  title,
  children,
}: {
  readonly role: string;
  readonly title: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <li className="border-t border-line-strong pt-6 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-y-0">
      <p className="mb-2 text-[13px] font-semibold text-fg-2">{role}</p>
      <h3 className="text-[20px] font-bold tracking-[-0.02em] text-balance">{title}</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-pretty text-fg-2">{children}</p>
    </li>
  );
}

export function Overview(): ReactNode {
  const anchor = useAnchors();
  const titleId = useId();
  return (
    <section
      id={anchor("how")}
      aria-labelledby={titleId}
      className={cn(WRAP, SPACE, "scroll-mt-4")}
    >
      <h2 id={titleId} className={cn(H2, "max-w-[20ch]")}>
        Meet your data team
      </h2>
      <ol className="mt-12 grid gap-x-8 gap-y-10 sm:mt-16 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:grid-rows-[auto_auto_1fr] lg:gap-y-0">
        {JOBS.map((job) => (
          <Member key={job.id} role={job.role} title={job.job}>
            {job.text}
          </Member>
        ))}
      </ol>
    </section>
  );
}

export function Data(): ReactNode {
  return (
    <JobSection
      id="data"
      role="Data engineer"
      title="Fresh data every morning"
      lede="Dipper connects to Shopify and the tools around it and keeps everything up to date on a schedule your team sets. Nobody has to download reports and paste them together again."
    >
      <div className={cn(CARD, "overflow-hidden")}>
        <div className="flex items-center justify-between gap-4 border-b border-line-faint px-6 py-4">
          <span className="text-[14px] font-semibold">Connected</span>
          <span className="flex items-center gap-2 text-[13px] text-fg-2">
            <span className="size-2 rounded-full bg-good" />
            Updated this morning
          </span>
        </div>
        <ul className="divide-y divide-line-faint">
          {SOURCE_GROUPS.map((group) => (
            <li
              key={group.kind}
              className="grid gap-x-4 gap-y-0.5 px-6 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="text-[13px] text-fg-2">{group.kind}</span>
              <span className="text-[14px] font-semibold">{group.names}</span>
              <span className="hidden text-[12.5px] text-fg-3 tabular-nums sm:block">
                {group.updated}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </JobSection>
  );
}

const PLACES = ["Your dashboard", "Chat with Dipper", "Claude", "ChatGPT"] as const;

export function Numbers(): ReactNode {
  return (
    <JobSection
      id="numbers"
      role="Analytics engineer"
      title="Every number means one thing"
      lede="Your team and Dipper write down what each number means at your company. Dashboards and chats use those definitions, and so do Claude and ChatGPT once you connect them to Dipper."
    >
      <div className={cn(CARD, "p-6 sm:p-8")}>
        <p className="text-[13px] font-semibold text-fg-2">What “net revenue” means</p>
        <p className="mt-3 text-[20px] leading-snug font-semibold tracking-[-0.02em] text-balance">
          Sales after discounts and returns, plus shipping, before tax.
        </p>
        <h3 className="mt-8 border-b border-line-faint pb-3 text-[13px] font-semibold text-fg-2">
          Last week’s net revenue
        </h3>
        <ul className="flex flex-col divide-y divide-line-faint">
          {PLACES.map((place) => (
            <li key={place} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-[14px] font-semibold">{place}</span>
              <span className="text-[20px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                $48,210
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 text-[13px] text-fg-2">
          <CircleCheckIcon aria-hidden="true" className="size-4 text-good" />
          The same number in all four places
        </p>
      </div>
    </JobSection>
  );
}

function Change({ up, children }: { readonly up: boolean; readonly children: ReactNode }) {
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums",
        up ? "text-good" : "text-bad",
      )}
    >
      <Arrow aria-hidden="true" className="size-3.5" />
      <span>
        <span className="sr-only">{up ? "up " : "down "}</span>
        <span aria-hidden="true">{up ? "+" : "−"}</span>
        {children}
      </span>
    </span>
  );
}

export function Review(): ReactNode {
  return (
    <JobSection
      id="review"
      role="Analyst"
      title="Your Monday review is already written"
      lede={[
        "Ask Dipper a question whenever one comes up, or have it email you when a number crosses a line, like ROAS dropping under 2.",
        "Set up a Monday review once, and each week Dipper writes up the week before, with what changed and what might explain it.",
      ]}
    >
      <div className={cn(CARD, "p-6 sm:p-8")}>
        <div className="flex items-center gap-3 border-b border-line-faint pb-5">
          <span className="grid size-9 place-items-center rounded-control bg-sunken">
            <CalendarClockIcon aria-hidden="true" className="size-4 text-fg-2" />
          </span>
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold">Weekly review</span>
            <span className="text-[12.5px] text-fg-3">Every Monday at 7:00 AM</span>
          </div>
        </div>
        <p className="mt-5 text-[12.5px] text-fg-3">Monday, March 9</p>
        <p className="mt-2 text-[18px] leading-[1.5] font-semibold tracking-[-0.01em] text-pretty">
          Both channels grew, and online grew most
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-pretty text-fg-2">
          You made <Figure>$48,210</Figure>, up 6.2% on the week before and 23.9% on the same week
          last year. Online orders rose 4.1%, and new customers 9%.
        </p>
        <h3 className="mt-6 text-[13px] font-semibold">Change from the week before</h3>
        <ul className="mt-2 flex flex-col divide-y divide-line-faint">
          {MOVERS.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-4 py-2 text-[14px]">
              <span>{row.name}</span>
              <Change up={row.by >= 0}>{formatWholeMoney(Math.abs(row.by))}</Change>
            </li>
          ))}
        </ul>
        <h3 className="mt-6 text-[13px] font-semibold">What happened</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-pretty text-fg-2">
          The spring email went out Wednesday, the same day sales jumped.
        </p>
      </div>
    </JobSection>
  );
}

/** One thing that stays the brand's own, with an icon and a line on what it means. */
function Kept({
  icon: Icon,
  title,
  children,
}: {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <li className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 border-t border-line-faint py-4">
      <Icon aria-hidden="true" className="mt-1 size-4 text-fg-2" />
      <div>
        <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.02em]">{title}</h3>
        <p className="mt-1 text-[14px] leading-relaxed text-pretty text-fg-2">{children}</p>
      </div>
    </li>
  );
}

export function Closing(): ReactNode {
  const titleId = useId();
  const reduced = useReducedMotion();
  return (
    <section aria-labelledby={titleId} className={cn(WRAP, SPACE)}>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div>
          <h2 id={titleId} className={H2}>
            Yours to keep
          </h2>
          <p className={cn(LEDE, "mt-5 max-w-[56ch]")}>
            When your team corrects Dipper or explains how the business works, Dipper suggests a
            note for someone to approve, like what a word means at your company. Those notes belong
            to you along with your definitions and dashboards, and they go with you if you leave.
            Dipper’s code is on GitHub for anyone to read.
          </p>
          <ul className="mt-8 max-w-[56ch] border-b border-line-faint">
            <Kept icon={DatabaseIcon} title="Your data stays separate">
              Each brand gets its own Dipper, and its data stays in its own warehouse.
            </Kept>
            <Kept icon={EyeOffIcon} title="Customer details stay hidden">
              Customer names and emails stay hidden from anyone you haven’t allowed to see them, in
              Dipper and in Claude or ChatGPT.
            </Kept>
            <Kept icon={HistoryIcon} title="Earlier versions are kept">
              Dipper records who changed a number’s meaning or a dashboard, and you can go back to
              any earlier version.
            </Kept>
          </ul>
          <div className="mt-10">
            <GitHubButton />
          </div>
        </div>
        <div className="order-first w-[200px] lg:order-none lg:w-auto [&>svg]:w-full lg:[&>svg]:w-[280px]">
          <Pond still={reduced} />
        </div>
      </div>
    </section>
  );
}
