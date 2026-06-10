'use client'

interface ScoreInputProps {
  name: string
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export function ScoreInput({ name, value, onChange, disabled }: ScoreInputProps) {
  return (
    <div className="score-stepper">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={disabled || value === 0}
        aria-label="Diminuir"
      >
        −
      </button>
      <span className="score-value">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(20, value + 1))}
        disabled={disabled}
        aria-label="Aumentar"
      >
        +
      </button>
      <input type="hidden" name={name} value={value} />
    </div>
  )
}
