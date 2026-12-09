import { MotionProvider } from '@/components/motion/MotionProvider';
import { Cursor } from '@/components/motion/Cursor';
import { ReleaseProvider } from '@/components/release/ReleaseProvider';
import { Nav } from '@/components/nav/Nav';
import { Hero } from '@/components/hero/Hero';
import { Archive } from '@/components/archive/Archive';
import { Featured } from '@/components/featured/Featured';
import { About } from '@/components/about/About';
import { Listen } from '@/components/listen/Listen';
import { Footer } from '@/components/footer/Footer';

export default function Home() {
  return (
    <MotionProvider>
      <ReleaseProvider>
        <a href="#conteudo" className="skip-link">
          pular para o conteúdo
        </a>
        <Nav />
        <main id="conteudo">
          {/* inside main so blend modes in the sections can see the night */}
          <div className="night-ground" id="night-ground" aria-hidden="true" />
          <Hero />
          <Archive />
          <Featured />
          <About />
          <Listen />
        </main>
        <Footer />
        <Cursor />
      </ReleaseProvider>
    </MotionProvider>
  );
}
