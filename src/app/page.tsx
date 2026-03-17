import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-amber-50 px-6 py-12 text-center">
      <h1 className="text-3xl font-extrabold text-amber-900 sm:text-4xl">
        Sunday School Games
      </h1>
      <p className="max-w-md text-gray-600">
        Lesson-driven games for all age bands. Choose a game to get started!
      </p>

      {/* Primary Pals (ages 6-8) */}
      <section className="w-full max-w-2xl">
        <h2 className="mb-3 text-xl font-bold text-amber-800">
          Primary Pals (Ages 6–8)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <GameCard
            href="/games/primary/verse-builder/pp-19c"
            title="Choose This Day"
            description="Rebuild the memory verse from shuffled words."
            scripture="Joshua 24:15"
          />
          <GameCard
            href="/games/primary/right-choice-maze/pp-19c"
            title="Choose the Helping Path"
            description="Navigate a branching maze by making helpful, kind choices."
            scripture="Matthew 25:31-46"
          />
        </div>
      </section>

      {/* Answer (ages 9-12) */}
      <section className="w-full max-w-2xl">
        <h2 className="mb-3 text-xl font-bold text-amber-800">
          Answer (Ages 9–12)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <GameCard
            href="/games/answer/missionary-quest/a-081"
            title="Mission in Our Town"
            description="Complete local service-and-witness missions across a town map."
            scripture="Matthew 25:31-40; James 2:15-18"
          />
        </div>
      </section>

      {/* Search Junior (ages 13-17) */}
      <section className="w-full max-w-2xl">
        <h2 className="mb-3 text-xl font-bold text-amber-800">
          Search Junior (Ages 13–17)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <GameCard
            href="/games/search-jr/faith-decisions/s-081"
            title="Feet in Action"
            description="Make faith-based decisions about service, witness, and urgency — then see the consequences through Scripture."
            scripture="Matthew 25:31-40; James 2:15-18"
          />
          <GameCard
            href="/games/search-jr/scripture-reasoning/s-081"
            title="Reason from the Word"
            description="Select the best Scripture to support a claim, mark your leading verse, and build a clear explanation."
            scripture="Matthew 25:31-40; James 2:15-18; Revelation 12:11"
          />
        </div>
      </section>

      {/* Search Senior (ages 18+) */}
      <section className="w-full max-w-2xl">
        <h2 className="mb-3 text-xl font-bold text-amber-800">
          Search Senior (Ages 18+)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <GameCard
            href="/games/search-sr/scripture-mastery/sr-081"
            title="Master the Lesson"
            description="Identify, connect, and order verses to demonstrate mastery of doctrinal and practical themes."
            scripture="Matthew 25:31-40; James 2:15-18; Revelation 21:7"
          />
          <GameCard
            href="/games/search-sr/spiritual-growth-sim/sr-081"
            title="Walk Worthily"
            description="Make daily choices across a simulated week and see how they shape your spiritual growth."
            scripture="Matthew 25:31-40; James 2:15-18; Revelation 21:7"
          />
        </div>
      </section>
    </main>
  );
}

function GameCard({
  href,
  title,
  description,
  scripture,
}: Readonly<{
  href: string;
  title: string;
  description: string;
  scripture: string;
}>) {
  return (
    <Link
      href={href}
      className="flex min-h-[120px] flex-col items-start gap-2 rounded-xl border border-amber-200 bg-white p-6 text-left shadow transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
    >
      <h2 className="text-lg font-bold text-amber-800">{title}</h2>
      <p className="text-sm text-gray-600">{description}</p>
      <span className="mt-auto rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-700">
        {scripture}
      </span>
    </Link>
  );
}
