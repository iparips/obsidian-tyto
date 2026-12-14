import { useState } from 'preact/hooks'

interface CopyButtonProps {
  className: string
  label: string
  disabled?: boolean
  textFn: () => string
}

// A clipboard the vault has not granted rejects, and the label stays put:
// saying Copied when nothing was copied is the one wrong answer here.
export const CopyButton = ({ className, label, disabled, textFn }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(textFn()).then(
      () => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1500)
      },
      () => {},
    )
  }

  return (
    <button
      className={className}
      aria-label={copied ? 'Copied' : label}
      disabled={disabled}
      onClick={copy}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}
