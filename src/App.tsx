import { BookingProvider } from './lib/booking'
import { Fleet } from './components/Fleet'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Closing, Faq, HowItWorks } from './components/Info'
import { MobileBar } from './components/MobileBar'
import { ReserveSheet } from './components/Reserve'
import { Rubicon } from './components/Rubicon'

export function App() {
  return (
    <BookingProvider>
      <a className="skip" href="#fleet">
        Skip to the fleet
      </a>
      <Header />
      <main>
        <Hero />
        <Fleet />
        <Rubicon />
        <HowItWorks />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <MobileBar />
      <ReserveSheet />
    </BookingProvider>
  )
}
