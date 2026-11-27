import { BookingProvider } from './lib/booking'
import { Fleet } from './components/Fleet'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Closing, Faq, HowItWorks, TrustStrip } from './components/Info'
import { ReserveSheet } from './components/Reserve'

export function App() {
  return (
    <BookingProvider>
      <a className="skip" href="#fleet">
        Skip to the fleet
      </a>
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Fleet />
        <HowItWorks />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <ReserveSheet />
    </BookingProvider>
  )
}
