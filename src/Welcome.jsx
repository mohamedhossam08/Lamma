import { motion } from 'framer-motion'
import { CoinIcon, UsersIcon, ShopIcon, LayersIcon, CrownIcon } from './Icons'

const DECK_CARDS = [
  { id: 1, rot: -16, x: -78, y: 20, z: 1 },
  { id: 6, rot: -8, x: -40, y: 6, z: 2 },
  { id: 2, rot: 0, x: 0, y: -4, z: 4 },
  { id: 3, rot: 8, x: 40, y: 6, z: 2 },
  { id: 12, rot: 16, x: 78, y: 20, z: 1 },
]

export default function Welcome({
  onPlay,
  onShop,
  coins = 250,
  rosterCount = 3,
  activeBadge,
}) {
  return (
    <div className="welcome-v2">
      {/* شريط علوي هادي وخفيف */}
      <motion.div
        className="wlc-top"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="wlc-chip">
          <CrownIcon size={13} />
          <span>{activeBadge ? activeBadge.name : 'عضو في اللمّة'}</span>
        </div>
        <div className="wlc-chip coin">
          <CoinIcon size={15} />
          <strong>{coins}</strong>
        </div>
      </motion.div>

      {/* مروحة كروت الألعاب الحقيقية */}
      <div className="wlc-deck" aria-hidden="true">
        <div className="wlc-deck-glow" />
        {DECK_CARDS.map((c, idx) => (
          <motion.div
            key={c.id}
            className="wlc-card"
            style={{ zIndex: c.z }}
            initial={{ opacity: 0, y: 60, scale: 0.78, rotate: 0, x: 0 }}
            animate={{ opacity: 1, y: c.y, scale: 1, rotate: c.rot, x: c.x }}
            transition={{
              type: 'spring',
              stiffness: 190,
              damping: 20,
              delay: 0.08 + idx * 0.06,
            }}
          >
            <img src={`/images/game${c.id}.png`} alt="" />
          </motion.div>
        ))}
      </div>

      {/* العنوان والوصف */}
      <motion.div
        className="wlc-copy"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32, duration: 0.38 }}
      >
        <span className="wlc-kicker">ألعاب شلة على موبايل واحد</span>
        <h1 className="wlc-title">اللمّة</h1>
        <p className="wlc-desc">
          افتح الموبايل وسط صحابك، اختار لعبة، وابدأ الضحك والتحدي في ثواني من غير أي تعقيد.
        </p>

        <div className="wlc-stats">
          <div className="wlc-stat">
            <LayersIcon size={16} />
            <span>12 لعبة</span>
          </div>
          <div className="wlc-stat">
            <UsersIcon size={16} />
            <span>{rosterCount} بالشلة</span>
          </div>
          <div className="wlc-stat">
            <ShopIcon size={16} />
            <span>ثيمات وباكجات</span>
          </div>
        </div>
      </motion.div>

      {/* أزرار الدخول في مكان مريح لإبهام الموبايل */}
      <motion.div
        className="wlc-actions"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.35 }}
      >
        <motion.button
          className="tactile-btn primary lg wlc-cta"
          whileTap={{ scale: 0.97 }}
          onClick={onPlay}
        >
          ابدأ اللعب
        </motion.button>

        <button className="tactile-btn ghost lg" onClick={onShop}>
          <ShopIcon size={18} />
          استكشف المتجر والهدايا
        </button>

        <p className="wlc-note">بدون تسجيل دخول — الأسماء والكوينز بتتحفظ تلقائي على جهازك</p>
      </motion.div>
    </div>
  )
}
