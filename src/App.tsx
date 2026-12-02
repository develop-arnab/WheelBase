import { Fleet } from './components/Fleet'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { BookBand, HowItWorks, Locations } from './components/Sections'

export function App() {
  return (
    <>
      <a className="skip" href="#fleet">
        Skip to the fleet
      </a>
      <Header />
      <main id="top">
        <Fleet />
        <Locations />
        <HowItWorks />
        <BookBand />
      </main>
      <Footer />
    </>
  )
}
