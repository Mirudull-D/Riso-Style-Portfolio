import Hero from '../sections/Hero'
import Work from '../sections/Work'
import About from '../sections/About'
import Process from '../sections/Process'
import Stack from '../sections/Stack'
import Experience from '../sections/Experience'
import Contact from '../sections/Contact'

export default function Home({ started, onReady }) {
  return (
    <main>
      <Hero started={started} onReady={onReady} />
      <Work />
      <About />
      <Process />
      <Stack />
      <Experience />
      <Contact />
    </main>
  )
}
