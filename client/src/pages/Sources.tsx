type Props = {
  onBack: () => void
}

function Sources({ onBack }: Props) {
  return (
    <main className="page">
      <button className="back" onClick={onBack}>
        ← 設定に戻る
      </button>
      <h1>計算の出典</h1>

      <section className="card source">
        <h2>運動の強さ（METs）</h2>
        <p>
          Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of
          Physical Activities: A third update of the energy costs of human
          activities. Journal of Sport and Health Science. 2024;13(1):6-12.{' '}
          <a href="https://pacompendium.com/" target="_blank" rel="noreferrer">
            pacompendium.com
          </a>
        </p>
      </section>

      <section className="card source">
        <h2>基礎代謝</h2>
        <p>
          Mifflin MD, St Jeor ST, et al. A new predictive equation for resting
          energy expenditure in healthy individuals. American Journal of Clinical
          Nutrition. 1990;51(2):241-247.
        </p>
      </section>
    </main>
  )
}

export default Sources
