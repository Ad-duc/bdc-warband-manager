/*
 * File:        src/features/reader/RulesPrintPage.tsx
 * Role:        Print view of the French translation of the rules, laid out
 *              as a book for A4 paper (src/styles/rules-print.css): cover,
 *              epigraph, contents, then each chapter opened by a title page
 *              with its text on two columns. By default the book follows the
 *              original; three options add the translator's notes, the
 *              change logs and the glossary. Two ready-made PDF files (built
 *              by scripts/build-rules-pdf.ts) are offered as downloads when
 *              they are published next to the application. The screen shows
 *              the pages as a preview; the application frame is hidden when
 *              printing. No feedback links in this view.
 * Author:      Adrien Duclaud
 * Created:     2026-10-20
 * License:     MIT
 */

import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { hrefFor } from "../../app/router.ts";
import {
  BOOK_EDITION,
  PDF_EDITIONS,
  bookChapters,
  chapterNumeral,
  epigraph,
  splitOpener,
  stripTranslatorSections,
  type BookOptions,
} from "./book.ts";
import { CHAPTERS, loadChapter, type Chapter } from "./chapters.ts";
import { plainHeading, renderChapter } from "./markdown.ts";
import { scenarioMapSvg } from "./scenario-maps.ts";

const BASE = import.meta.env.BASE_URL;

/** Chapter whose opening text is the epigraph of the book. */
const INTRODUCTION = "introduction";
/** Chapter whose diagrams are the battlefield maps. */
const SCENARIOS = "scenarios";

interface LoadedChapter {
  chapter: Chapter;
  markdown: string;
}

interface PrintedChapter {
  chapter: Chapter;
  /** Title page: numeral, title and opening text. Null when the chapter has none. */
  opener: { numeral: string | null; html: string } | null;
  html: string;
}

type State = { status: "loading" } | { status: "ready"; chapters: LoadedChapter[] } | { status: "error" };

const OPTION_KEYS = [
  "translatorNotes",
  "journals",
  "glossary",
] as const satisfies readonly (keyof BookOptions)[];

/** Loads the Markdown of every chapter, in book order. */
async function loadBook(): Promise<LoadedChapter[]> {
  return Promise.all(CHAPTERS.map(async (chapter) => ({ chapter, markdown: await loadChapter(chapter) })));
}

/** True when the ready-made PDF files are published next to the application. */
async function pdfFilesAvailable(): Promise<boolean> {
  try {
    const answers = await Promise.all(
      PDF_EDITIONS.map((edition) => fetch(`${BASE}downloads/${edition.file}`, { method: "HEAD" })),
    );
    // A missing file can be answered with the application page: check the type too.
    return answers.every((a) => a.ok && (a.headers.get("content-type") ?? "").includes("pdf"));
  } catch {
    return false;
  }
}

function printChapter({ chapter, markdown }: LoadedChapter, options: BookOptions): PrintedChapter {
  const prefix = `p-${chapter.id}`;
  const source = options.translatorNotes ? markdown : stripTranslatorSections(markdown);
  const figure =
    chapter.id === SCENARIOS
      ? (index: number, description: string) => {
          const html = scenarioMapSvg(index + 1, description);
          return html === undefined ? undefined : { html };
        }
      : undefined;
  if (chapter.kind !== "rules")
    return { chapter, opener: null, html: renderChapter(source, { prefix }).html };
  const { title, lead, body } = splitOpener(source);
  const html = renderChapter(body, { prefix, ...(figure === undefined ? {} : { figure }) }).html;
  // The cover and the epigraph page stand for the title page of the introduction.
  if (chapter.id === INTRODUCTION) return { chapter, opener: null, html };
  return {
    chapter,
    opener: {
      numeral: chapterNumeral(plainHeading(title)),
      html: renderChapter(`# ${title}\n\n${lead}`, { prefix: `${prefix}-o` }).html,
    },
    html,
  };
}

export function RulesPrintPage() {
  const { t } = useTranslation();
  const [state, setState] = useState<State>({ status: "loading" });
  const [options, setOptions] = useState<BookOptions>(BOOK_EDITION);
  const [pdfReady, setPdfReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadBook()
      .then((chapters) => {
        if (active) setState({ status: "ready", chapters });
      })
      .catch(() => {
        if (active) setState({ status: "error" });
      });
    void pdfFilesAvailable().then((available) => {
      if (active) setPdfReady(available);
    });
    return () => {
      active = false;
    };
  }, []);

  const loaded = state.status === "ready" ? state.chapters : null;
  const book = useMemo(() => {
    if (loaded === null) return null;
    const kept = new Set(bookChapters(CHAPTERS, options).map((c) => c.id));
    const introduction = loaded.find((c) => c.chapter.id === INTRODUCTION);
    return {
      epigraph:
        introduction === undefined
          ? ""
          : renderChapter(epigraph(splitOpener(introduction.markdown).lead), { prefix: "p-epigraph" }).html,
      chapters: loaded.filter((c) => kept.has(c.chapter.id)).map((c) => printChapter(c, options)),
    };
  }, [loaded, options]);

  return (
    <div>
      <section
        aria-labelledby="rules-print-heading"
        className="no-print panel-parchment mb-6 space-y-3 p-4 sm:p-6"
      >
        <h1 id="rules-print-heading" className="title-page">
          {t("reader.print.title")}
        </h1>
        <p className="text-sm">{t("reader.print.intro")}</p>

        <fieldset className="space-y-1">
          <legend className="font-bold">{t("reader.print.options.legend")}</legend>
          {OPTION_KEYS.map((key) => (
            <label key={key} className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={options[key]}
                onChange={(e) => {
                  setOptions({ ...options, [key]: e.target.checked });
                }}
              />
              {t(`reader.print.options.${key}`)}
            </label>
          ))}
        </fieldset>

        <p className="text-sm">{t("reader.print.help")}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-solid"
            disabled={book === null}
            onClick={() => {
              window.print();
            }}
          >
            {t("print.print")}
          </button>
          {pdfReady &&
            PDF_EDITIONS.map((edition) => (
              <a key={edition.id} className="btn" href={`${BASE}downloads/${edition.file}`} download>
                {t(`reader.print.pdf.${edition.id}`)}
              </a>
            ))}
          <a className="btn" href={hrefFor({ name: "rules", chapter: null })}>
            {t("reader.print.back")}
          </a>
        </div>
        <p className="text-sm">{pdfReady ? t("reader.print.pdf.help") : t("reader.print.pdf.unavailable")}</p>
      </section>

      {state.status === "loading" && (
        <p className="no-print" aria-busy="true">
          {t("reader.print.loading")}
        </p>
      )}
      {state.status === "error" && (
        <p className="no-print" role="alert">
          {t("reader.error")}
        </p>
      )}
      {book !== null && (
        <div lang="fr" className="rules-book" data-testid="rules-book">
          <section
            className="rules-book-cover"
            aria-label={t("reader.print.coverLabel")}
            data-book-unit="cover"
          >
            <img className="rules-book-cover-logo" src={`${BASE}images/print/logo.webp`} alt="" />
            <p className="rules-book-cover-title">{t("reader.print.coverTitle")}</p>
            <p className="rules-book-cover-author">{t("reader.print.coverAuthor")}</p>
            <p className="rules-book-cover-subtitle">{t("reader.print.coverRules")}</p>
            <p className="rules-book-cover-translation">{t("reader.print.coverTranslation")}</p>
            <p className="rules-book-cover-note">{t("reader.notice")}</p>
            <p className="rules-book-cover-note">{t("reader.print.coverSource")}</p>
          </section>

          {book.epigraph !== "" && (
            <section
              className="rules-book-epigraph"
              aria-label={t("reader.print.epigraphLabel")}
              data-book-unit="epigraph"
              dangerouslySetInnerHTML={{ __html: book.epigraph }}
            />
          )}

          <nav className="rules-book-toc" aria-label={t("reader.contents")} data-book-unit="contents">
            <h2 className="title-section">{t("reader.contents")}</h2>
            <ol>
              {book.chapters.map(({ chapter }) => (
                <li key={chapter.id}>
                  <span>{chapter.title}</span>
                  <span className="rules-book-toc-page" data-toc-page={chapter.id} />
                </li>
              ))}
            </ol>
          </nav>

          {book.chapters.map(({ chapter, opener, html }) => (
            <div key={chapter.id} className="rules-book-part" data-testid="rules-book-chapter">
              {opener !== null && (
                <section
                  className="rules-book-opener reader-content"
                  aria-label={chapter.title}
                  data-book-unit={chapter.id}
                >
                  {opener.numeral !== null && (
                    <p className="rules-book-opener-numeral" aria-hidden="true">
                      {opener.numeral}
                    </p>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: opener.html }} />
                </section>
              )}
              <section
                className="rules-book-chapter reader-content"
                aria-label={
                  opener === null ? chapter.title : t("reader.print.chapterText", { title: chapter.title })
                }
                data-book-unit={opener === null ? chapter.id : `${chapter.id}-text`}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
