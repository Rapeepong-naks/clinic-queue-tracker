function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          MedQueue
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Clinic queue tracker
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600">
          A simple way to book an appointment and follow its progress.
        </p>
        <button
          className="mt-8 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          type="button"
        >
          Get started
        </button>
      </section>
    </main>
  )
}

export default App
