export type Page = 'home' | 'settings'

type Props = {
  page: Page
  onMove: (page: Page) => void
}

const tabs = [
  {
    page: 'home',
    label: 'ホーム',
    icon: <path d="M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5" />,
  },
  {
    page: 'settings',
    label: '設定',
    icon: (
      <>
        <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
        <circle cx="16" cy="7" r="3" />
        <circle cx="8" cy="17" r="3" />
      </>
    ),
  },
] as const

function NavBar({ page, onMove }: Props) {
  return (
    <nav className="nav">
      {tabs.map((tab) => (
        <button
          key={tab.page}
          className={page === tab.page ? 'tab on' : 'tab'}
          aria-current={page === tab.page ? 'page' : undefined}
          onClick={() => onMove(tab.page)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {tab.icon}
          </svg>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}

export default NavBar
