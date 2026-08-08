"use client";

import { useEffect, useMemo, useState } from "react";
import {
  allQuestions,
  categories,
  CategoryId,
  Question,
  roadSignQuestions,
  roadSignTopics,
} from "@/src/data/questions";

type View =
  | "home"
  | "categories"
  | "road-signs"
  | "practice"
  | "category"
  | "flashcards"
  | "favourites"
  | "review"
  | "sign-library";

type StoredState = {
  studied: string[];
  favourites: string[];
  review: string[];
  shuffle: boolean;
  preference?: string;
  last?: {
    title: string;
    href: string;
    index: number;
    current: number;
    total: number;
  };
};

const defaultState: StoredState = {
  studied: [],
  favourites: [],
  review: [],
  shuffle: false,
};

const randomSizes = [10, 20, 30, 50, "All"] as const;

function loadStored(): StoredState {
  if (typeof window === "undefined") return defaultState;
  try {
    const stored = window.localStorage.getItem("driving-test-practice");
    return stored ? { ...defaultState, ...JSON.parse(stored) } : defaultState;
  } catch {
    return defaultState;
  }
}

function saveStored(state: StoredState) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("driving-test-practice", JSON.stringify(state));
  }
}

function shuffleQuestions(items: Question[]) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function categoryTitle(id: string) {
  return categories.find((category) => category.id === id)?.title ?? "Practice";
}

function byCategory(category: CategoryId) {
  return allQuestions.filter((question) => question.category === category);
}

function bySignTopic(topic?: string) {
  if (!topic || topic === "all") return roadSignQuestions;
  return roadSignQuestions.filter((question) => question.subcategory === topic);
}

function formatProgress(done: number, total: number) {
  return `${done} / ${total} studied`;
}

export function StudyApp({
  initialView = "home",
  category,
  subcategory,
}: {
  initialView?: View;
  category?: CategoryId;
  subcategory?: string;
}) {
  const [stored, setStored] = useState<StoredState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [preferenceOpen, setPreferenceOpen] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const next = loadStored();
      setStored(next);
      setPreferenceOpen(!next.preference);
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (hydrated) saveStored(stored);
  }, [hydrated, stored]);

  function patchStored(patch: Partial<StoredState>) {
    setStored((current) => ({ ...current, ...patch }));
  }

  function choosePreference(preference: string) {
    patchStored({ preference });
    setPreferenceOpen(false);
  }

  const studiedSet = useMemo(() => new Set(stored.studied), [stored.studied]);
  const favouriteSet = useMemo(() => new Set(stored.favourites), [stored.favourites]);
  const reviewSet = useMemo(() => new Set(stored.review), [stored.review]);

  const stats = {
    studied: stored.studied.length,
    roadSigns: roadSignQuestions.filter((question) => studiedSet.has(question.id)).length,
    review: stored.review.length,
    favourites: stored.favourites.length,
  };

  let content;
  if (initialView === "home") {
    content = (
      <Home
        stats={stats}
        stored={stored}
        studiedSet={studiedSet}
        onChoosePreference={choosePreference}
        preferenceOpen={preferenceOpen}
      />
    );
  } else if (initialView === "categories") {
    content = <Categories studiedSet={studiedSet} />;
  } else if (initialView === "road-signs") {
    content = <RoadSigns studiedSet={studiedSet} />;
  } else if (initialView === "sign-library") {
    content = <SignLibrary />;
  } else if (initialView === "favourites") {
    content = (
      <PracticeSession
        title="Favourites"
        questions={allQuestions.filter((question) => favouriteSet.has(question.id))}
        stored={stored}
        patchStored={patchStored}
      />
    );
  } else if (initialView === "review") {
    content = (
      <PracticeSession
        title="Review List"
        questions={allQuestions.filter((question) => reviewSet.has(question.id))}
        stored={stored}
        patchStored={patchStored}
      />
    );
  } else if (initialView === "flashcards") {
    content = (
      <Flashcards
        questions={stored.shuffle ? shuffleQuestions(allQuestions) : allQuestions}
        stored={stored}
        patchStored={patchStored}
      />
    );
  } else if (initialView === "practice") {
    content = <RandomPractice stored={stored} patchStored={patchStored} />;
  } else {
    const questions = subcategory ? bySignTopic(subcategory) : category ? byCategory(category) : allQuestions;
    const title = subcategory
      ? roadSignTopics.find((topic) => topic.id === subcategory)?.title ?? "Road Signs"
      : category
        ? categoryTitle(category)
        : "Practice";
    content = (
      <PracticeSession
        title={title}
        subtitle={subcategory ? "Road Signs" : undefined}
        questions={stored.shuffle ? shuffleQuestions(questions) : questions}
        stored={stored}
        patchStored={patchStored}
      />
    );
  }

  return (
    <main className="app-shell">
      <TopNav shuffle={stored.shuffle} onShuffle={(shuffle) => patchStored({ shuffle })} />
      {content}
    </main>
  );
}

function TopNav({
  shuffle,
  onShuffle,
}: {
  shuffle: boolean;
  onShuffle: (shuffle: boolean) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={menuOpen ? "topbar menu-open" : "topbar"}>
      <a className="brand" href="/">
        <span className="brand-mark">L</span>
        <span>
          <strong>Irish Driving Test Practice</strong>
          <small>Memorisation, not correction</small>
        </span>
      </a>
      <button
        className="menu-button"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span>{menuOpen ? "Close" : "Menu"}</span>
      </button>
      <nav id="primary-navigation" className="nav-links" aria-label="Primary navigation">
        <a href="/categories">Categories</a>
        <a href="/sign-library">Sign Library</a>
        <a href="/flashcards">Flashcards</a>
        <a href="/favourites">Favourites</a>
        <a href="/review">Review</a>
      </nav>
      <label className="shuffle-toggle">
        <input
          type="checkbox"
          checked={shuffle}
          onChange={(event) => onShuffle(event.target.checked)}
        />
        Shuffle
      </label>
    </header>
  );
}

function Home({
  stats,
  stored,
  studiedSet,
  preferenceOpen,
  onChoosePreference,
}: {
  stats: { studied: number; roadSigns: number; review: number; favourites: number };
  stored: StoredState;
  studiedSet: Set<string>;
  preferenceOpen: boolean;
  onChoosePreference: (preference: string) => void;
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Practical Driving Test - Ireland</p>
          <h1>Irish Driving Test Practice</h1>
          <p>
            Practice road signs, vehicle controls, technical checks and common questions for the
            Irish driving test.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="/road-signs">Study Road Signs</a>
            <a className="secondary-button" href="/practice">Random Practice</a>
          </div>
        </div>
        <div className="hero-panel" aria-label="Progress summary">
          <Metric label="Questions studied" value={stats.studied} />
          <Metric label="Road signs studied" value={stats.roadSigns} />
          <Metric label="Questions to review" value={stats.review} />
          <Metric label="Favourite questions" value={stats.favourites} />
        </div>
      </section>

      {preferenceOpen ? (
        <section className="section-band">
          <h2>What would you like to practise?</h2>
          <div className="choice-grid">
            {["Road Signs", "Car Controls", "Road Rules", "Everything"].map((choice) => (
              <button className="choice-card" key={choice} onClick={() => onChoosePreference(choice)}>
                {choice}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {stored.last ? (
        <section className="continue-band">
          <div>
            <span className="eyebrow">Continue studying</span>
            <h2>{stored.last.title}</h2>
            <p>Question {stored.last.current} of {stored.last.total}</p>
          </div>
          <a className="primary-button" href={stored.last.href}>Continue</a>
        </section>
      ) : null}

      <section className="section-band">
        <div className="section-heading">
          <h2>Study by Category</h2>
          <a href="/categories">View all</a>
        </div>
        <CategoryGrid studiedSet={studiedSet} />
      </section>
    </>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <span>{value}</span>
      <small>{label}</small>
    </div>
  );
}

function Categories({ studiedSet }: { studiedSet: Set<string> }) {
  return (
    <section className="page-section">
      <PageTitle
        eyebrow="Study by Category"
        title="Choose a category"
        description="Progress means the answer was revealed. The site does not score right or wrong answers."
      />
      <CategoryGrid studiedSet={studiedSet} />
    </section>
  );
}

function CategoryGrid({ studiedSet }: { studiedSet: Set<string> }) {
  return (
    <div className="card-grid">
      {categories.map((categoryItem) => {
        const questions = byCategory(categoryItem.id);
        const studied = questions.filter((question) => studiedSet.has(question.id)).length;
        const href = categoryItem.id === "road-signs" ? "/road-signs" : `/${categoryItem.id}`;
        return (
        <a className="category-card" href={href} key={categoryItem.id}>
            <span className="category-icon">{categoryItem.title.slice(0, 2)}</span>
            <strong>{categoryItem.title}</strong>
            <p>{categoryItem.description}</p>
            <small>{questions.length} questions - {formatProgress(studied, questions.length)}</small>
        </a>
      );
    })}
      <a className="category-card accent" href="/practice">
        <span className="category-icon">RP</span>
        <strong>Random Practice</strong>
        <p>Mix all categories without repeating questions in the same session.</p>
        <small>{allQuestions.length} available questions</small>
      </a>
    </div>
  );
}

function RoadSigns({ studiedSet }: { studiedSet: Set<string> }) {
  return (
    <section className="page-section">
      <PageTitle
        eyebrow="Road Signs"
        title="Choose a topic"
        description="Each prompt shows one supplied sign image and reveals the answer only after you ask for it."
      />
      <div className="card-grid">
        {roadSignTopics.map((topic) => {
          const questions = bySignTopic(topic.id);
          const studied = questions.filter((question) => studiedSet.has(question.id)).length;
          return (
            <a className="category-card" href={`/road-signs/${topic.id}`} key={topic.id}>
              <span className="category-icon">{topic.title.slice(0, 2)}</span>
              <strong>{topic.title}</strong>
              <p>{questions.length} questions</p>
              <small>{formatProgress(studied, questions.length)}</small>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function PracticeSession({
  title,
  subtitle,
  questions,
  stored,
  patchStored,
}: {
  title: string;
  subtitle?: string;
  questions: Question[];
  stored: StoredState;
  patchStored: (patch: Partial<StoredState>) => void;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState("");
  const [completed, setCompleted] = useState(false);
  const current = questions[index];
  const favouriteSet = useMemo(() => new Set(stored.favourites), [stored.favourites]);
  const reviewSet = useMemo(() => new Set(stored.review), [stored.review]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const requested = Number(new URLSearchParams(window.location.search).get("q") ?? "0");
      setIndex(Number.isInteger(requested) && requested >= 0 && requested < questions.length ? requested : 0);
      setRevealed(false);
      setAnswer("");
      setCompleted(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [title, questions.length]);

  if (!current) {
    return (
      <section className="page-section">
        <PageTitle eyebrow={subtitle ?? "Practice"} title={title} description="No questions are available here yet." />
        <a className="primary-button" href="/categories">Back to categories</a>
      </section>
    );
  }

  if (completed) {
    return (
      <section className="practice-layout">
        <a className="back-link" href="/categories">Back</a>
        <article className="question-card completion-card">
          <p className="eyebrow">{subtitle ?? current.category.replaceAll("-", " ")}</p>
          <h1>Practice Completed</h1>
          <p>You have revealed all answers in this session. No score was recorded.</p>
          <div className="answer-actions">
            <button
              className="primary-button"
              type="button"
              onClick={() => {
                setIndex(0);
                setRevealed(false);
                setAnswer("");
                setCompleted(false);
              }}
            >
              Restart Practice
            </button>
            <a className="secondary-button" href="/categories">Choose another category</a>
          </div>
        </article>
      </section>
    );
  }

  function reveal() {
    setRevealed(true);
    const studied = stored.studied.includes(current.id) ? stored.studied : [...stored.studied, current.id];
    patchStored({
      studied,
      last: {
        title,
        href: typeof window === "undefined" ? "/" : `${window.location.pathname}?q=${index}`,
        index,
        current: index + 1,
        total: questions.length,
      },
    });
  }

  function toggle(listName: "favourites" | "review") {
    const list = stored[listName];
    const next = list.includes(current.id)
      ? list.filter((id) => id !== current.id)
      : [...list, current.id];
    patchStored({ [listName]: next } as Partial<StoredState>);
  }

  function nextQuestion() {
    if (index >= questions.length - 1) {
      setCompleted(true);
      return;
    }
    setIndex(index + 1);
    setRevealed(false);
    setAnswer("");
  }

  function previousQuestion() {
    setIndex(Math.max(index - 1, 0));
    setRevealed(false);
    setAnswer("");
    setCompleted(false);
  }

  return (
    <section className="practice-layout">
      <a className="back-link" href="/categories">Back</a>
      <div className="practice-header">
        <div>
          <p className="eyebrow">{subtitle ?? current.category.replaceAll("-", " ")}</p>
          <h1>{title}</h1>
        </div>
        <span className="question-count">Question {index + 1} of {questions.length}</span>
      </div>

      <article className="question-card">
        {current.image ? (
          <div className="question-image-wrap">
            <img src={current.image} alt={`Study prompt for ${current.question}`} className="question-image" />
          </div>
        ) : null}
        <h2>{current.question}</h2>
        <label className="answer-input">
          <span>Your answer (optional)</span>
          <textarea
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Type your answer here if you want to practise recall..."
          />
        </label>
        {!revealed ? (
          <button className="primary-button full-width" onClick={reveal}>Show Answer</button>
        ) : (
          <div className="answer-panel" role="status">
            <span>Correct answer</span>
            <p>{current.answer}</p>
            <div className="answer-actions">
              <button className="secondary-button" type="button" onClick={previousQuestion} disabled={index === 0}>
                Previous Question
              </button>
              <button className="secondary-button" onClick={() => toggle("favourites")}>
                {favouriteSet.has(current.id) ? "Remove Favourite" : "Add to Favourites"}
              </button>
              <button className="secondary-button" onClick={() => toggle("review")}>
                {reviewSet.has(current.id) ? "Remove Review" : "Review Later"}
              </button>
              <button className="primary-button" onClick={nextQuestion}>Next Question</button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}

function RandomPractice({
  stored,
  patchStored,
}: {
  stored: StoredState;
  patchStored: (patch: Partial<StoredState>) => void;
}) {
  const [size, setSize] = useState<(typeof randomSizes)[number] | null>(null);
  const questions = useMemo(() => {
    if (!size) return [];
    const shuffled = shuffleQuestions(allQuestions);
    return size === "All" ? shuffled : shuffled.slice(0, size);
  }, [size]);

  if (size) {
    return (
      <PracticeSession
        title={`Random Practice - ${size} questions`}
        questions={questions}
        stored={stored}
        patchStored={patchStored}
      />
    );
  }

  return (
    <section className="page-section">
      <PageTitle
        eyebrow="Random Practice"
        title="Choose session length"
        description="Questions are mixed across categories and are not repeated within the session."
      />
      <div className="choice-grid">
        {randomSizes.map((option) => (
          <button className="choice-card" key={option} onClick={() => setSize(option)}>
            {option} questions
          </button>
        ))}
      </div>
    </section>
  );
}

function Flashcards({
  questions,
  stored,
  patchStored,
}: {
  questions: Question[];
  stored: StoredState;
  patchStored: (patch: Partial<StoredState>) => void;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = questions[index];

  function reveal() {
    setRevealed(true);
    const studied = stored.studied.includes(current.id) ? stored.studied : [...stored.studied, current.id];
    patchStored({ studied });
  }

  function next() {
    setIndex((index + 1) % questions.length);
    setRevealed(false);
  }

  function previous() {
    setIndex(Math.max(index - 1, 0));
    setRevealed(false);
  }

  return (
    <section className="practice-layout">
      <PageTitle eyebrow="Flashcards" title="Reveal and move on" description="No scoring, just memory practice." />
      <article className="question-card flashcard">
        {current.image ? (
          <div className="question-image-wrap">
            <img src={current.image} alt={`Flashcard prompt for ${current.question}`} className="question-image" />
          </div>
        ) : null}
        <h2>{current.question}</h2>
        {revealed ? (
          <div className="answer-panel">
            <span>Correct answer</span>
            <p>{current.answer}</p>
          </div>
        ) : null}
        <div className="answer-actions">
          <button className="secondary-button" type="button" onClick={previous} disabled={index === 0}>
            Previous
          </button>
          {!revealed ? (
            <button className="primary-button" onClick={reveal}>Reveal Answer</button>
          ) : null}
          <button className="secondary-button" onClick={next}>Next</button>
        </div>
      </article>
    </section>
  );
}

function SignLibrary() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = roadSignQuestions.filter((question) => {
    const matchesFilter = filter === "all" || question.subcategory === filter;
    const matchesQuery = question.answer.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <section className="page-section">
      <PageTitle
        eyebrow="Road Sign Library"
        title="Search road signs"
        description="Browse the supplied road-sign set by name or topic."
      />
      <div className="library-tools">
        <label>
          <span>Search road signs</span>
          <div className="search-control">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="roundabout" />
            <button className="secondary-button" type="button" onClick={() => setQuery("")} disabled={!query}>
              Clear
            </button>
          </div>
        </label>
        <div className="filter-row" role="list" aria-label="Road sign filters">
          {roadSignTopics.map((topic) => (
            <button
              className={filter === topic.id ? "filter active" : "filter"}
              key={topic.id}
              type="button"
              onClick={() => setFilter(topic.id)}
            >
              {topic.title.replace(" Signs", "")}
            </button>
          ))}
        </div>
      </div>
      {filtered.length ? (
        <div className="sign-grid">
          {filtered.map((question) => (
            <article className="sign-card" key={question.id}>
              {question.image ? <img src={question.image} alt={question.answer} /> : null}
              <strong>{question.answer}</strong>
              <small>{question.subcategory}</small>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-note">No road signs match this search.</p>
      )}
    </section>
  );
}

function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
