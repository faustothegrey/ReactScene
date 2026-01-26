import { DynamicCompositionPlayer } from './components/DynamicCompositionPlayer';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            ReactScene
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400">
            Text-to-Animation with Remotion & Claude
          </p>
        </header>

        <DynamicCompositionPlayer />

        <footer className="mt-20 text-center text-sm text-zinc-500 dark:text-zinc-500">
          <p>Powered by Next.js, Remotion and Claude</p>
        </footer>
      </div>
    </main>
  );
}
