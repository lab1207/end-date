import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Orbit from "./components/Orbit";
import {
  addMonths,
  calculateRemaining,
  defaultTarget,
  formatLongDate,
  formatTarget,
  formatTime,
  startOfDay,
  toLocalInput,
} from "./lib/time";

const STORAGE_KEY = "end-date:v2";
const DEFAULT_TITLE = "A new decade";

type StoredState = {
  target: string;
  title: string;
};

function readInitialState(): StoredState {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const queryDate = params.get("date");
    const queryTitle = params.get("title");
    if (queryDate) {
      const parsed = new Date(queryDate);
      if (Number.isFinite(parsed.getTime())) {
        return {
          target: toLocalInput(parsed),
          title: (queryTitle || DEFAULT_TITLE).slice(0, 64),
        };
      }
    }

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<StoredState>;
        if (parsed.target && Number.isFinite(new Date(parsed.target).getTime())) {
          return {
            target: parsed.target,
            title: (parsed.title || DEFAULT_TITLE).slice(0, 64),
          };
        }
      }
    } catch {
      // The page still works without storage.
    }
  }

  return {
    target: toLocalInput(defaultTarget()),
    title: DEFAULT_TITLE,
  };
}

function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}

export default function App() {
  const initial = useMemo(readInitialState, []);
  const [target, setTarget] = useState(initial.target);
  const [title, setTitle] = useState(initial.title);
  const [now, setNow] = useState(() => new Date());
  const [notice, setNotice] = useState<string | null>(null);
  const controlsRef = useRef<HTMLElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const targetDate = useMemo(() => new Date(target), [target]);
  const remaining = useMemo(
    () => calculateRemaining(targetDate, now),
    [targetDate, now],
  );
  const hasValidTarget = Number.isFinite(targetDate.getTime());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ target, title }));
    } catch {
      // Storage is optional.
    }

    const url = new URL(window.location.href);
    url.searchParams.set("date", target);
    url.searchParams.set("title", title);
    window.history.replaceState({}, "", url);
    document.title = `${title || "End Date"} — End Date`;
  }, [target, title]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const setPreset = (date: Date, name: string) => {
    setTarget(toLocalInput(date));
    setTitle(name);
    setNotice("Horizon set. The countdown updated.");
  };

  const focusDate = () => {
    controlsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => dateRef.current?.focus(), 360);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Link copied. The date travels with it.");
    } catch {
      setNotice("Copying is blocked here — copy the address bar instead.");
    }
  };

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setTarget(next);
  };

  const handleTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value.slice(0, 64));
  };

  const reset = () => {
    setTarget(toLocalInput(defaultTarget()));
    setTitle(DEFAULT_TITLE);
    setNotice("Back to the default horizon.");
  };

  const nextNewYear = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  const oneYear = startOfDay(addMonths(now, 12));
  const oneMonth = startOfDay(addMonths(now, 1));
  const horizon2030 = new Date(2030, 0, 1, 0, 0, 0, 0);

  return (
    <div className="site-shell">
      <div className="atmosphere" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="End Date home">
          <span className="orbit-mark" aria-hidden="true" />
          <span>END</span>
          <span className="wordmark-slash">/</span>
          <span>DATE</span>
        </a>
        <p className="topbar-note">
          <span className="live-dot" aria-hidden="true" />
          {!hasValidTarget
            ? "Choose a date / local"
            : remaining.past
              ? "Horizon passed / local"
              : "Countdown armed / local"}
        </p>
        <nav className="topbar-links" aria-label="Primary">
          <a href="#method">Method</a>
          <a href="#privacy">Privacy</a>
          <a
            href="https://github.com/lab1207/end-date"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="event-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-rule" aria-hidden="true" />
              The horizon / fixed
            </p>
            <h1 id="event-title">{title || "Untitled date"}</h1>
            <p className="target-line">
              <span className="target-label">Target</span>
              <span>{formatTarget(targetDate)}</span>
              <span className="target-separator" aria-hidden="true">
                /
              </span>
              <span>{formatTime(targetDate)}</span>
            </p>
            <p className="hero-lede">
              {!hasValidTarget
                ? "Choose a date. The rings need a fixed point before they can move."
                : remaining.past
                  ? "The count is over. The rings have stopped."
                  : "The date is set. The distance is not. Every second below is already leaving."}
            </p>

            {remaining.past ? (
              <p className="past-banner">
                {target && Number.isFinite(targetDate.getTime())
                  ? "The horizon has passed. Set a new one below."
                  : "Choose a valid date to start the countdown."}
              </p>
            ) : (
              <div className="breakdown" aria-label="Remaining time breakdown">
                <div className="breakdown-item day">
                  <span className="breakdown-label">Days</span>
                  <strong>{remaining.totalDays.toLocaleString("en-US")}</strong>
                  <span className="breakdown-unit">to the end</span>
                </div>
                <div className="breakdown-item hour">
                  <span className="breakdown-label">Hours</span>
                  <strong>{formatCount(remaining.hours)}</strong>
                  <span className="breakdown-unit">of a day</span>
                </div>
                <div className="breakdown-item minute">
                  <span className="breakdown-label">Minutes</span>
                  <strong>{formatCount(remaining.minutes)}</strong>
                  <span className="breakdown-unit">of an hour</span>
                </div>
                <div className="breakdown-item second">
                  <span className="breakdown-label">Seconds</span>
                  <strong>{formatCount(remaining.seconds)}</strong>
                  <span className="breakdown-unit">of a minute</span>
                </div>
              </div>
            )}

            <div className="hero-actions">
              <button className="button button-primary" type="button" onClick={focusDate}>
                Set a new date
              </button>
              <button className="button button-quiet" type="button" onClick={share}>
                Copy the link
              </button>
            </div>
            <p className="local-note">
              No account. No server. The clock runs on this device.
            </p>
          </div>

          <div className="orbit-stage">
            <span className="stage-label stage-label-top">
              The fixed point /{" "}
              {!hasValidTarget ? "NO DATE" : remaining.past ? "PASSED" : "LIVE"}
            </span>
            <span className="stage-label stage-label-bottom">
              {!hasValidTarget || remaining.past
                ? "SET A NEW HORIZON"
                : "LOCAL TIME"}
            </span>
            <Orbit remaining={remaining} title={title || "this date"} valid={hasValidTarget} />
          </div>
        </section>

        <section
          className="controls"
          id="controls"
          ref={controlsRef}
          aria-labelledby="controls-title"
        >
          <div className="controls-heading">
            <div>
              <p className="eyebrow">The console</p>
              <h2 id="controls-title">Set the horizon.</h2>
            </div>
            <span className="controls-meta">
              <span className="live-dot" aria-hidden="true" />
              Local / private
            </span>
          </div>

          <div className="control-grid">
            <label className="field">
              <span className="field-label">Event name</span>
              <input
                className="text-input"
                type="text"
                value={title}
                maxLength={64}
                onChange={handleTitleChange}
                placeholder="What are you counting toward?"
              />
              <span className="field-hint">Shown as the title above.</span>
            </label>

            <label className="field">
              <span className="field-label">Target date + time</span>
              <input
                ref={dateRef}
                className="text-input date-input"
                type="datetime-local"
                value={target}
                onChange={handleDateChange}
              />
              <span className="field-hint">
                {Number.isFinite(targetDate.getTime())
                  ? formatLongDate(targetDate)
                  : "Pick a valid date and time."}
              </span>
            </label>

            <div className="preset-block">
              <span className="field-label">Quick set</span>
              <div className="preset-list">
                <button
                  type="button"
                  className="preset"
                  onClick={() => setPreset(nextNewYear, "A new year")}
                >
                  Next new year
                </button>
                <button
                  type="button"
                  className="preset"
                  onClick={() => setPreset(oneYear, "One year from today")}
                >
                  One year
                </button>
                <button
                  type="button"
                  className="preset"
                  onClick={() => setPreset(oneMonth, "One month from today")}
                >
                  One month
                </button>
                <button
                  type="button"
                  className="preset"
                  onClick={() => setPreset(horizon2030, "A new decade")}
                >
                  2030
                </button>
              </div>
              <span className="field-hint">Presets keep your local time zone.</span>
            </div>

            <div className="control-actions">
              <span className="field-label">Keep a copy</span>
              <div className="action-list">
                <button className="button button-small" type="button" onClick={share}>
                  Copy link
                </button>
                <button className="button button-small button-outline" type="button" onClick={reset}>
                  Reset
                </button>
              </div>
              <span className="field-hint">Share the exact date and title.</span>
            </div>
          </div>
        </section>

        <section className="method" id="method" aria-labelledby="method-title">
          <div className="method-heading">
            <div>
              <p className="eyebrow">The instrument</p>
              <h2 id="method-title">The date does not move.</h2>
            </div>
            <p className="method-intro">
              End Date turns the distance into four rings. The date stays fixed;
              the rest is what leaves. The center keeps the whole distance in
              view while the seconds come off the clock.
            </p>
          </div>
          <div className="method-grid">
            <article>
              <span className="method-number">01</span>
              <h3>Set the date</h3>
              <p>
                Name the horizon and choose a local date and time. Nothing is
                uploaded, synced, or sent to a calendar.
              </p>
            </article>
            <article>
              <span className="method-number">02</span>
              <h3>Watch the distance</h3>
              <p>
                Each ring tracks the share of its unit still remaining. The arcs
                shorten as the hours, minutes, and seconds run out.
              </p>
            </article>
            <article>
              <span className="method-number">03</span>
              <h3>Keep the link</h3>
              <p>
                The date and title persist on this device. A share link carries
                them without an account or a server.
              </p>
            </article>
          </div>
          <div className="privacy-note" id="privacy">
            <span className="privacy-mark" aria-hidden="true">
              Ø
            </span>
            <p>
              <strong>Private by default.</strong> Nothing leaves this browser.
              No accounts, analytics, or network calls after the page loads. The
              countdown is a local calculation, not a reminder service.
            </p>
          </div>
        </section>
      </main>

      {notice && (
        <div className="notice" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      <footer className="footer">
        <div className="footer-mark">
          <span className="orbit-mark" aria-hidden="true" />
          END / DATE
        </div>
        <p>
          A small tool by{" "}
          <a href="https://github.com/lab1207" target="_blank" rel="noreferrer">
            lab1207
          </a>
          . Source under GPL-3.0.
        </p>
        <a
          className="footer-link"
          href="https://github.com/lab1207/end-date"
          target="_blank"
          rel="noreferrer"
        >
          View source <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </div>
  );
}
