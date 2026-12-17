import type { ToolDefinition } from "./tools";
import type { ToolEditorial } from "./tool-editorial";
import type { ToolVerification } from "./tool-verification";

export const resetTool: ToolDefinition = {
  slug: "codex-reset-tracker", name: "Codex Reset Tracker", category: "Data", kind: "codex-reset",
  eyebrow: "Track Codex usage limits", published: "2026-12-17", contentUpdated: "2026-12-17",
  description: "Check the latest global reset and track 5-hour and weekly Codex limits with local countdowns.",
  seoTitle: "Codex Reset Tracker — 5-Hour & Weekly Limit Countdown",
  seoDescription: "See the last global Codex reset, 24h and 48h forecasts and recent history. Paste /status for personal 5-hour and weekly timers with calendar reminders.",
  keywords: ["Codex reset tracker", "when does Codex reset", "Codex usage limits", "weekly reset time", "Codex status", "quota countdown"],
  inputLabel: "Codex limit lines", outputLabel: "Personal timers", action: "Import timers",
  sample: "5h limit: [████████████░░░░░░░░] 60% left (resets 15:00)", fileExtension: "ics",
  faq: [
    { question: "Did Codex reset today?", answer: "The last global reset is shown in your local time. Check the update timestamp before relying on it. A global report cannot confirm the balance on a specific account." },
    { question: "When does my weekly Codex limit reset?", answer: "Open the usage page or run /status in Codex CLI and look for the weekly limit. Enter the displayed reset time. Use Just reset only at the start of a fresh seven-day window." },
    { question: "What is a banked reset?", answer: "A banked reset is a credit that eligible users may be able to redeem separately. The history strip includes these events alongside global resets. Check your account for eligibility and expiry." },
    { question: "Do I need to connect my account?", answer: "No. XXF reads the text you provide locally and saves only timer deadlines and remaining percentages. A separate browser request fetches public data from codex-reset.com." },
    { question: "Will the timer restart automatically?", answer: "The countdown stops at the entered time. Check your usage again and set a new deadline when you see one. If a deadline changes, replace any calendar reminder you previously imported." },
  ],
};

export const resetEditorial: ToolEditorial = {
  overview: [
    "The top panel answers when the community last observed a global reset. The two personal clocks answer a different question. They count down to the deadlines your account shows, even if the public feed is unavailable.",
    "Open History to see the local dates and times behind the highlighted days. The forecast estimates the chance of at least one global reset or new banked reset in each window. The first 24 hours are included in the 48-hour figure, so adding the percentages would count that time twice.",
  ],
  steps: [
    "Run /status in Codex CLI or open Check usage. Look for a percentage left and the next reset time for each limit your account shows.",
    "Choose Paste /status and copy just the limit lines. For manual entry, choose the date and time in the displayed browser time zone. Leave the percentage blank for a countdown alone.",
    "Compare quota left with time left. The vertical marker shows how much time remains in a five-hour or seven-day window. Update the quota after a work session.",
    "Download an .ics file and import it into your calendar if you want a reminder. Your calendar app controls notification delivery.",
  ],
  useCases: [
    "Check whether a long task fits within the remaining short window.",
    "Compare weekly usage with an evenly distributed budget before a busy day.",
    "Keep an account deadline visible while following public reset announcements.",
  ],
  notes: [
    "A clock without a date means today in the browser time zone. For a remote terminal in another zone, convert the time and set it manually.",
    "Import supports English 5h limit and Weekly limit lines. Omit account details, unrelated model limits, tokens and credentials.",
    "Remaining quota is a snapshot. The tracker cannot measure token use, grant a reset or confirm an account balance.",
    "Public data refreshes every five minutes while the page is visible. Forecasts over an hour old are hidden. Clear each timer to remove it from this browser.",
  ],
  guideSlugs: ["unix-timestamps-without-timezone-bugs"],
  references: [
    { title: "Codex CLI commands", publisher: "OpenAI", url: "https://developers.openai.com/codex/cli/slash-commands/" },
    { title: "Public reset feed and attribution", publisher: "Codex Reset", url: "https://codex-reset.com/developers" },
    { title: "How the forecasts are calculated", publisher: "Codex Reset", url: "https://codex-reset.com/forecast-method" },
  ],
};

export const resetExample = {
  scenario: "Suppose the local time is noon. Enter 15:00 today for the five-hour limit and 60 in the percentage field. Adjust the example time if testing later in the day.",
  observation: "Three hours remain out of five, or 60% of the window. With 60% of the quota left, the colored bar meets the time marker. At 40% left, consumption is 20 percentage points ahead of an even pace.",
};

export const resetVerification: ToolVerification = {
  reviewed: "2026-12-17", level: "Automated",
  method: "Parse limit lines across midnight and New Year, reject expired dates, check countdown boundaries and verify the UTC event and calendar alarm.",
  invariant: "Personal deadlines come from local input and remain independent of public forecast updates.",
  boundary: "Tests verify calculations and import formats. Account balances and future resets require confirmation in Codex.",
};
