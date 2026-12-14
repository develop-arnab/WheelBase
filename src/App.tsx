import { Fleet } from './components/Fleet'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { AddOns, BookBand, HowItWorks } from './components/Sections'

export function App() {
  return (
    <>
      <a className="skip" href="#fleet">
        Skip to the fleet
      </a>
      <Header />
      <main id="top">
        <Fleet />
        <AddOns />
        <HowItWorks />
        <BookBand />
      </main>
      <Footer />
    </>
  )
}
