import { ReactNode } from 'react'

interface PanelProps {
  title?: string
  children: ReactNode
  className?: string
}

export function Panel({ title, children, className = '' }: PanelProps) {
  return (
    <div className={`pixel-panel ${className}`.trim()}>
      {title ? <h2 className="pixel-panel__title">{title}</h2> : null}
      {children}
    </div>
  )
}
