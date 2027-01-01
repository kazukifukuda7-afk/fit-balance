type Props = {
  onBack: () => void
}

const collected = [
  { what: 'ログインID、パスワード', why: '本人かどうかを確かめるため' },
  { what: 'ニックネーム', why: '画面に表示するため' },
  {
    what: '性別、生年月日、身長、体重',
    why: '年齢、消費カロリー、目標カロリー、PFCを計算するため',
  },
  {
    what: '食事、筋トレ、運動、メモ、目標の設定',
    why: '記録を表示し、カロリー収支を計算するため',
  },
  {
    what: '接続元の情報（IPアドレス）',
    why: '不正なログインや大量の登録を防ぐため。一時的に数えるだけで、データベースには保存しません',
  },
]

// 情報の使い道と、計算の出典
function About({ onBack }: Props) {
  return (
    <main className="page about">
      <button className="back" onClick={onBack}>
        ← 戻る
      </button>
      <h1>このアプリについて</h1>

      <section className="card">
        <h2>集める情報と使い道</h2>
        <dl>
          {collected.map(({ what, why }) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{why}</dd>
            </div>
          ))}
        </dl>
        <p>ここに書いた使い道のほかには使いません。</p>
      </section>

      <section className="card">
        <h2>情報の扱い方</h2>
        <ul>
          <li>記録を見られるのは、ログインした本人だけです。開発者は、不具合の対応などで必要なときに見ることがあります。</li>
          <li>本人の同意なく、ほかの人や会社に渡しません。法律で決められた場合を除きます。</li>
          <li>パスワードは、元に戻せない形に変えて保存します。</li>
          <li>広告や、行動を調べるための道具は使っていません。</li>
          <li>Cookieは、ログインを続けるためだけに使います。</li>
          <li>お試し用のアカウントは誰でも入れます。入れた記録は、ほかの人にも見えます。</li>
        </ul>
      </section>

      <section className="card">
        <h2>削除と問い合わせ</h2>
        <p>
          自分で登録したアカウントは、「設定」の「アカウントの削除」でいつでも消せます。ログインに使う情報と、すべての記録を一緒に消します。
        </p>
        <p>
          ログインできない場合や、情報の確認、訂正、質問は、
          <a
            href="https://github.com/kazukifukuda7-afk/fit-balance/issues"
            target="_blank"
            rel="noreferrer"
          >
            GitHubの問い合わせページ
          </a>
          から連絡してください。書いた内容は公開されるので、個人情報やパスワードは書かないでください。
        </p>
        <p className="note">開発者：kazukifukuda7-afk（個人）</p>
      </section>

      <section className="card">
        <h2>計算の出典</h2>
        <h3>運動の強さ（METs）</h3>
        <p>
          Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of
          Physical Activities: A third update of the energy costs of human
          activities. Journal of Sport and Health Science. 2024;13(1):6-12.{' '}
          <a href="https://pacompendium.com/" target="_blank" rel="noreferrer">
            pacompendium.com
          </a>
        </p>
        <h3>基礎代謝</h3>
        <p>
          Mifflin MD, St Jeor ST, et al. A new predictive equation for resting
          energy expenditure in healthy individuals. American Journal of Clinical
          Nutrition. 1990;51(2):241-247.
        </p>
      </section>

      <section className="card">
        <h2>数値について</h2>
        <p>
          カロリーや目標は、計算で出した推定値です。病気の診断、治療、予防のためのものではありません。持病がある人や体調が悪い人は、医師に相談してください。
        </p>
      </section>
      <p className="note">2027年1月2日 作成</p>
    </main>
  )
}

export default About
