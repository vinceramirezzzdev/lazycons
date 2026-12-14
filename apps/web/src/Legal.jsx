/**
 * Terms and Privacy for lazycons.lazyspace.cloud. Plain words, and only what is true of this site:
 * no accounts, no cookies of our own, no analytics, no ads. If the site starts collecting anything,
 * update the Privacy page in the same change.
 */
const UPDATED = 'December 14, 2026'
const REPO = 'https://github.com/vinceramirezzzdev/lazycons'
const CONTACT = `${REPO}/issues`

function Page({ title, short, children }) {
  return (
    <main className="legal">
      <article className="legal-body">
        <h1>{title}</h1>
        <p className="legal-date">Last updated {UPDATED}</p>
        <p className="legal-short">
          <b>In short:</b> {short}
        </p>
        {children}
      </article>
    </main>
  )
}

const Ext = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)

export function Privacy() {
  return (
    <Page title="Privacy" short="Right now there are no accounts, no cookies, no analytics and no ads. We don't ask for or keep any personal information.">
      <section>
        <h2>No tracking</h2>
        <p>There is no sign-up and no form that sends anything to us. We don't run analytics, ad trackers or third-party scripts, and we don't keep any personal information.</p>
        <p>
          Everything you see and hear is made in your browser. The icons are drawn on the page, the animations run on your device, and
          the sounds are synthesised with your browser's Web Audio. We never ask for your microphone, camera or location.
        </p>
        <p>Settings like sound on or off and laziness only live in the open page. They are gone when you reload or close it.</p>
      </section>

      <section>
        <h2>The npm packages</h2>
        <p>
          <code>@lazycons/core</code>, <code>@lazycons/icons</code> and <code>@lazycons/react</code> collect no data and make no network
          requests. They don't phone home. Sounds are made on the device of whoever is using your app.
        </p>
      </section>

      <section>
        <h2>Links to other sites</h2>
        <p>
          We link to GitHub, npm and Lazy Space. Those sites have their own privacy policies, and what they collect is up to them.
        </p>
      </section>

      <section>
        <h2>Changes</h2>
        <p>
          To help keep this free, we may add things like ads or analytics in the future. If we do, we'll update this page first, and ask
          for your consent where the law requires it.
        </p>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          Open an issue on <Ext href={CONTACT}>GitHub</Ext>.
        </p>
      </section>
    </Page>
  )
}

export function Terms() {
  return (
    <Page title="Terms" short="Lazycons is free and open source under the MIT License. Use the icons in personal and commercial work; just keep the license notice in copies of the package.">
      <section>
        <h2>Using the icons</h2>
        <p>
          The Lazycons code, icons and sounds are released under the <Ext href={`${REPO}/blob/main/LICENSE`}>MIT License</Ext>. You can use
          them in personal and commercial projects, change them and share them. The one condition: keep the copyright and license notice
          in copies of the package. You don't need to credit us on screen, though it's always nice.
        </p>
      </section>

      <section>
        <h2>The name and the mark</h2>
        <p>
          The MIT License covers the code, not the name. Please don't use the Lazycons name or the sleepy logo in a way that suggests your
          product is made or endorsed by us.
        </p>
      </section>

      <section>
        <h2>Sound in your product</h2>
        <p>
          Lazycons can make sound. If you ship it, give people an easy way to turn sound off. The library helps with that (
          <code>sound={'{false}'}</code> on an icon, or <code>setSoundEnabled(false)</code> for all of them), and browsers stay silent until
          someone taps or clicks.
        </p>
      </section>

      <section>
        <h2>Using this website</h2>
        <p>
          Browse, copy and play all you like. Please don't attack the site, overload it on purpose, or try to get into parts of it that
          aren't public.
        </p>
      </section>

      <section>
        <h2>No warranty</h2>
        <p>
          Lazycons is provided "as is", without warranty of any kind. We aren't liable for any damage or loss that comes from using the
          site or the packages, as the MIT License says in full.
        </p>
      </section>

      <section>
        <h2>Changes</h2>
        <p>We may update these terms from time to time. The date at the top shows the latest version.</p>
      </section>

      <section>
        <h2>Questions</h2>
        <p>
          Open an issue on <Ext href={CONTACT}>GitHub</Ext>.
        </p>
      </section>
    </Page>
  )
}
