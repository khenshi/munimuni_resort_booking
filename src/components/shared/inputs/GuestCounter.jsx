export default function GuestCounter({
  id,
  value,
  onChange,
  min = 1,
  max: maximum = 1000,
  required = true,
  disabled = false,
  ...inputProps
}) {
  const max =
    maximum !== null && maximum !== '' && Number.isFinite(Number(maximum)) ? Number(maximum) : 1000
  const hasCapacity = max >= min
  const count = Number(value)
  const hasValue = String(value).trim() !== ''
  const valid = hasValue && Number.isInteger(count) && count >= min && count <= max
  const invalid = hasValue && !valid
  const step = (direction) => {
    if (!hasCapacity) return
    onChange(
      String(
        hasValue && Number.isInteger(count) ? Math.min(max, Math.max(min, count + direction)) : min,
      ),
    )
  }
  const buttonClass =
    'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-sm font-medium text-ink/70 transition-colors duration-150 hover:bg-sand-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-cyan disabled:cursor-not-allowed disabled:opacity-35'
  return (
    <div className="inline-flex w-full min-w-0 max-w-[200px] items-center rounded-[10px] border border-ink/20 bg-white p-0.5 has-[:focus-visible]:border-cyan/80 has-[input:disabled]:bg-ink/[.025]">
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || !hasCapacity || !hasValue || (Number.isFinite(count) && count <= min)}
        aria-label="Decrease guests"
        onClick={() => step(-1)}
      >
        −
      </button>
      <input
        {...inputProps}
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step="1"
        required={required}
        disabled={disabled}
        value={value}
        aria-invalid={inputProps['aria-invalid'] || invalid}
        className="w-8! min-w-0 flex-1 rounded-sm border-0 bg-transparent p-0 text-center! font-body text-sm font-medium text-ink [appearance:textfield] focus-visible:outline-2 focus-visible:outline-cyan [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || !hasCapacity || (hasValue && Number.isFinite(count) && count >= max)}
        aria-label="Increase guests"
        onClick={() => step(1)}
      >
        +
      </button>
    </div>
  )
}
