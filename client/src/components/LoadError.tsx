type Props = {
  onRetry: () => void
}

function LoadError({ onRetry }: Props) {
  return (
    <section className="card">
      <p role="alert">読み込めませんでした。</p>
      <button className="primary" onClick={onRetry}>
        もう一度試す
      </button>
    </section>
  )
}

export default LoadError
