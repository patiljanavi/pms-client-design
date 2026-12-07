import BrandMark from "./BrandMark"

/**
 * Split screen for Login and Register: navy story panel on the left, form on the right.
 * Below 1024px the panel shrinks to a compact bar (brand + one line) so the form is on screen straight away.
 * mobileIntro = the one line shown in that bar.
 */
export default function AuthShell({ panel, mobileIntro, children }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Phones & tablets: compact bar */}
      <section className="bg-navy px-6 pb-6 pt-6 text-navy-foreground sm:px-10 lg:hidden">
        <BrandMark />
        {mobileIntro && <p className="mt-4 max-w-md text-base leading-relaxed text-navy-muted">{mobileIntro}</p>}
      </section>

      {/* Laptops & desktops: full story panel */}
      <section className="hidden flex-col gap-12 bg-navy px-12 py-14 text-navy-foreground lg:flex lg:w-1/2 xl:px-16">
        <BrandMark />
        <div className="my-auto max-w-md xl:max-w-lg">{panel}</div>
      </section>

      <main className="flex flex-1 justify-center px-6 py-10 sm:items-center sm:px-10 sm:py-12 lg:px-12">
        <div className="w-full max-w-sm sm:max-w-md">{children}</div>
      </main>
    </div>
  )
}
