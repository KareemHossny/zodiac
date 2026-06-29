import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Leaf, Gem, Users, Award, MapPin, Clock, Phone } from 'lucide-react';

const storeImage = '/assets/23d9d5e93eaefb759b50de2181da7a7c_1781483239717.jpg';


const values = [
  { icon: Gem, title: 'Premium Craft', desc: 'Every piece is made with carefully selected materials that age beautifully and feel exceptional from the first wear.' },
  { icon: Leaf, title: 'Conscious Choices', desc: 'We source fabrics responsibly, reduce waste in production, and aim for a smaller footprint without compromising quality.' },
  { icon: Users, title: 'Made for Every Man', desc: 'Our silhouettes are designed with the modern Egyptian man in mind — confident, contemporary, and effortlessly refined.' },
  { icon: Award, title: 'Unwavering Standards', desc: 'We test each garment through months of wear before it reaches you. If it doesn\'t last, it doesn\'t ship.' },
];


export default function AboutPage() {
  return (
    <div className="bg-[#F8F6F2] min-h-screen">

      {/* ── HERO ── */}
      <section className="relative bg-[#111111] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-32 pb-0 flex flex-col lg:flex-row items-end gap-0">
          <div className="flex-1 pb-16">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-[10px] tracking-[0.3em] text-[#C7A97B] font-semibold uppercase mb-4"
            >
              Our Story
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2 }}
              className="font-serif font-bold text-4xl lg:text-6xl text-white leading-tight mb-6"
            >
              Dressed for the<br />Modern Egyptian Man
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-sm text-[#888] leading-relaxed max-w-lg"
            >
              Founded in Cairo in 2019, Zodiac was born from a simple belief: that men in Egypt deserve clothing as considered and refined as what they'd find in the world's great fashion capitals — without leaving home.
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden lg:block w-96"
          >
            <img
              src={storeImage}
              alt="Zodiac Studio"
              className="w-full h-80 object-cover object-top"
            />
          </motion.div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="grid lg:grid-cols-2 gap-12 items-center"
        >
          <div>
            <p className="text-[10px] tracking-[0.25em] text-[#C7A97B] font-semibold uppercase mb-4">What We Believe</p>
            <h2 className="font-serif font-bold text-3xl lg:text-4xl text-[#111111] mb-6 leading-tight">
              Style is a form of<br />self-respect.
            </h2>
            <p className="text-sm text-[#666] leading-relaxed mb-5">
              Too many brands treat menswear as an afterthought. We treat it as craft. Each Zodiac garment goes through multiple rounds of fit testing, fabric evaluation, and quality checks before it earns a spot in our collection.
            </p>
            <p className="text-sm text-[#666] leading-relaxed">
              We keep our range intentionally focused — fewer pieces, made better — so every item you add to your wardrobe from us actually gets worn.
            </p>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?q=80&w=700&auto=format&fit=crop"
              alt="Zodiac Craft"
              className="w-full h-96 object-cover object-top"
            />
            <div className="absolute -bottom-4 -left-4 bg-[#C7A97B] p-6 hidden lg:block">
              <p className="font-serif font-bold text-3xl text-[#111]">5+</p>
              <p className="text-[10px] font-semibold tracking-[0.12em] text-[#111] uppercase mt-0.5">Years in Cairo</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── VALUES ── */}
      <section className="bg-white py-20">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <p className="text-[10px] tracking-[0.25em] text-[#C7A97B] font-semibold uppercase mb-3">Our Principles</p>
            <h2 className="font-serif font-bold text-3xl text-[#111111]">What We Stand For</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 border border-[#e0dcd6] flex items-center justify-center mx-auto mb-5">
                  <Icon size={20} strokeWidth={1.5} className="text-[#C7A97B]" />
                </div>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-[#111] uppercase mb-3">{title}</h3>
                <p className="text-xs text-[#888] leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ── OUR STORE ── */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-[10px] tracking-[0.25em] text-[#C7A97B] font-semibold uppercase mb-3">Visit Us</p>
          <h2 className="font-serif font-bold text-3xl text-[#111111]">Our Store</h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-0 border border-[#e8e4de] overflow-hidden">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="h-80 lg:h-auto min-h-[340px]"
          >
            <iframe
              title="Zodiac Store Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3452.0!2d32.549!3d29.974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sGamal+Abdel+Nasser+St%2C+El+Salam%2C+Suez%2C+Egypt!5e0!3m2!1sen!2seg!4v1700000000000!5m2!1sen!2seg"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '340px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>

          {/* Store info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white p-10 lg:p-14 flex flex-col justify-center gap-8"
          >
            <div className="flex items-start gap-5">
              <div className="w-10 h-10 border border-[#e0dcd6] flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin size={17} strokeWidth={1.5} className="text-[#C7A97B]" />
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-2">Address</p>
                <p className="text-sm font-medium text-[#111] leading-relaxed">
                  2 Gamal Abdel Nasser Street<br />
                  El Salam, Suez<br />
                  Egypt
                </p>
              </div>
            </div>

            <div className="w-full h-px bg-[#f0ece6]" />

            <div className="flex items-start gap-5">
              <div className="w-10 h-10 border border-[#e0dcd6] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock size={17} strokeWidth={1.5} className="text-[#C7A97B]" />
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-2">Opening Hours</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-xs text-[#888]">Saturday — Thursday</span>
                    <span className="text-xs font-semibold text-[#111]">12:00 PM — 10:00 PM</span>
                  </div>
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-xs text-[#888]">Friday</span>
                    <span className="text-xs font-semibold text-[#111]">2:00 PM — 10:00 PM</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full h-px bg-[#f0ece6]" />

            <div className="flex items-start gap-5">
              <div className="w-10 h-10 border border-[#e0dcd6] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Phone size={17} strokeWidth={1.5} className="text-[#C7A97B]" />
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-2">Get in Touch</p>
                <a
                  href="https://www.google.com/maps/search/2+Gamal+Abdel+Nasser+Street+El+Salam+Suez+Egypt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#C7A97B] hover:underline mt-1"
                >
                  <MapPin size={11} strokeWidth={2} /> Get Directions
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-[#111111] py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-xl mx-auto px-6 text-center"
        >
          <p className="text-[10px] tracking-[0.25em] text-[#C7A97B] font-semibold uppercase mb-4">Ready to Explore?</p>
          <h2 className="font-serif font-bold text-3xl text-white mb-5">Start With Our Latest Drops</h2>
          <p className="text-sm text-[#888] mb-8 leading-relaxed">
            Discover the pieces that define the Zodiac identity — from essential basics to statement outerwear.
          </p>
          <Link href="/new-arrivals">
            <button className="flex items-center gap-2 mx-auto bg-[#C7A97B] text-[#111] text-xs font-bold tracking-[0.15em] px-8 py-4 hover:bg-[#b8996a] transition-colors">
              SHOP NEW ARRIVALS <ArrowRight size={13} strokeWidth={2} />
            </button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}

