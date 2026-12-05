function AuthHeading({ className, title, description }) {
  return (
    <header className={className}>
      <h1 className="font-display text-[clamp(2rem,9vw,2.5rem)] leading-tight lg:text-5xl">
        {title}
      </h1>
      <p className="mt-2 text-lg text-[#6c5f53]">
        {description}
      </p>
    </header>
  );
}

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="min-h-dvh bg-[#faf6ed] text-[#302820] [color-scheme:light] lg:grid lg:grid-cols-[46%_54%]">
      <aside className="bg-[#ead6b9] px-7 pb-13 pt-9 lg:flex lg:flex-col lg:justify-between lg:gap-12 lg:px-[clamp(2.5rem,4.45vw,4.5rem)] lg:py-16">
        <div className="flex items-start gap-3 font-bold">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] bg-[#a63510] text-xl text-white lg:h-6"
          >
            ₹
          </span>
          <span className="self-center text-xl leading-[1.15] lg:self-start lg:text-[2.5rem]">
            BudgetYou
            <br className="hidden lg:block" />
            Track
          </span>
        </div>

        <AuthHeading
          title={title}
          description={description}
          className="auth-enter mt-[4.25rem] lg:hidden"
        />

        <div className="hidden lg:block">
          <p className="font-bold text-[#75513a]">Personal finance</p>
          <p className="mt-7 font-display text-[clamp(2.75rem,4.5vw,5.25rem)] leading-[1.22]">
            Know where your money goes.
          </p>
          <p className="mt-5 text-xl text-[#66584a]">
            Track expenses and plan your monthly budget.
          </p>
        </div>

        <div className="hidden rounded-[2px] bg-[#f6e9d8] p-7 lg:block">
          <p className="font-bold text-[#66584a]">December spending</p>
          <p className="mt-3 text-[2.6rem] font-bold leading-none">
            ₹12,450.00
          </p>
          <div
            aria-hidden="true"
            className="mt-6 h-1.5 rounded-full bg-[#d1b99e]"
          >
            <div className="h-full w-[62.25%] rounded-full bg-[#a63510]" />
          </div>
          <p className="mt-6 text-[#66584a]">of ₹20,000.00 budget</p>
        </div>
      </aside>

      <section className="px-7 pb-14 pt-11 lg:grid lg:place-items-center lg:px-12 lg:py-16">
        <div className="auth-enter mx-auto w-full max-w-[440px]">
          <AuthHeading
            title={title}
            description={description}
            className="mb-10 hidden lg:block"
          />

          {children}
        </div>
      </section>
    </main>
  );
}
