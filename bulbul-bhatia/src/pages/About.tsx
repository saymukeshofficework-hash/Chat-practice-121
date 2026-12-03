import PageHero from '../components/PageHero'
import SectionHeading from '../components/SectionHeading'
import CTA from '../components/CTA'
import { useLanguage } from '../i18n/LanguageContext'

const sections = [
  {
    key: 'astrologer',
    title: { en: 'About the Astrologer', hi: 'ज्योतिषी के बारे में' },
    body: {
      en: 'Welcome to AstroMaya! I am a Vedic Astrology practitioner with over three years of experience in studying birth charts and interpreting planetary influences. My work focuses on understanding planetary combinations and their impact on different aspects of life. Along with Vedic Astrology, I also offer Tarot Readings and Handwriting Analysis. Through AstroMaya, I aim to share my knowledge and provide clear, practical and meaningful guidance to help people understand their life situations better.',
      hi: 'AstroMaya में आपका स्वागत है! मैं एक वैदिक ज्योतिष साधक हूँ और मुझे जन्म कुंडलियों के अध्ययन तथा ग्रहों के प्रभावों की व्याख्या में तीन वर्ष से अधिक का अनुभव है। मेरा कार्य ग्रहों के योगों और जीवन के विभिन्न पहलुओं पर उनके प्रभाव को समझने पर केंद्रित है। वैदिक ज्योतिष के साथ-साथ मेरी सेवाओं में टैरो रीडिंग और हस्तलेख विश्लेषण भी शामिल हैं। AstroMaya के माध्यम से मेरा उद्देश्य अपना ज्ञान साझा करना और स्पष्ट, व्यावहारिक एवं सार्थक मार्गदर्शन देना है, ताकि लोग अपनी जीवन परिस्थितियों को बेहतर ढंग से समझ सकें।',
    },
  },
]

export default function About() {
  const { locale, t } = useLanguage()

  return (
    <>
      <PageHero eyebrow={t('nav.about')} title={t('sections.aboutPreviewTitle')} description={t('trust.title')} />
      <section className="bg-white py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr,1.4fr] lg:items-start">
          <div className="mx-auto w-full max-w-sm lg:sticky lg:top-24">
            <div className="glass-card overflow-hidden border-navy-900/10 bg-soft-gradient p-3 shadow-card">
              <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-4 rounded-xl bg-cosmic-gradient text-center text-white">
                <span className="text-6xl" aria-hidden="true">✦</span>
                <span className="font-serif text-3xl font-semibold">AstroMaya</span>
                <span className="px-8 text-sm text-white/70">
                  {locale === 'hi' ? 'टैरो रीडर, ज्योतिषी एवं शिक्षिका' : 'Tarot Reader, Astrologer & Teacher'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-10">
            {sections.map((section) => (
              <div key={section.key}>
                <h2 className="mb-2 text-xl font-semibold text-navy-900">{section.title[locale]}</h2>
                <p className="text-sm leading-relaxed text-navy-800/70">{section.body[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CTA />
    </>
  )
}
