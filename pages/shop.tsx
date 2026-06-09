import Head from 'next/head'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { SKINS, UPGRADE_DEFS, upgradeCost } from '@/game/config/upgrades'
import { ensureProfile } from '@/lib/profile'
import { purchaseSkin, purchaseUpgrade } from '@/lib/upgrades'

export default function ShopPage() {
  const [profile, setProfile] = useState(ensureProfile())

  const refresh = () => setProfile(ensureProfile())

  return (
    <>
      <Head>
        <title>Shop — Arena Rising</title>
      </Head>
      <main className="page shop-page">
        <Panel title="Arena Shop">
          <p className="shop-balance">Your coins: {profile.coins}</p>

          <h3 className="shop-section-title">Meta Upgrades</h3>
          <div className="shop-grid">
            {UPGRADE_DEFS.map((def) => {
              const level = profile.upgrades[def.id]
              const cost = upgradeCost(def.baseCost, level)
              const maxed = level >= def.maxLevel
              return (
                <div key={def.id} className="shop-item">
                  <h4>{def.name}</h4>
                  <p>{def.description}</p>
                  <p>
                    Lv {level}/{def.maxLevel}
                  </p>
                  <Button
                    disabled={maxed || profile.coins < cost}
                    onClick={() => {
                      if (purchaseUpgrade(def.id)) refresh()
                    }}
                  >
                    {maxed ? 'Maxed' : `Buy — ${cost} coins`}
                  </Button>
                </div>
              )
            })}
          </div>

          <h3 className="shop-section-title">Skins</h3>
          <div className="shop-grid">
            {SKINS.map((skin) => {
              const owned = profile.ownedSkins.includes(skin.id)
              const equipped = profile.equippedSkin === skin.id
              return (
                <div key={skin.id} className="shop-item">
                  <div
                    className="shop-skin-preview"
                    style={{ backgroundColor: `#${skin.color.toString(16).padStart(6, '0')}` }}
                  />
                  <h4>{skin.name}</h4>
                  <Button
                    disabled={!owned && profile.coins < skin.cost}
                    onClick={() => {
                      if (purchaseSkin(skin.id, skin.cost)) refresh()
                    }}
                  >
                    {equipped ? 'Equipped' : owned ? 'Equip' : `Buy — ${skin.cost} coins`}
                  </Button>
                </div>
              )
            })}
          </div>

          <Button href="/hub" variant="secondary">
            Back to Hub
          </Button>
        </Panel>
      </main>
    </>
  )
}
