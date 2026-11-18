import { useEffect, useId, useRef } from 'react'
import { getPaymentProofError } from '../../features/booking/payment'

function ReceiptPreview({ file }) {
  const image = useRef(null)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    image.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])
  return (
    <img
      ref={image}
      alt="Selected receipt preview"
      className="h-24 w-20 shrink-0 rounded-lg border border-ink/10 bg-white object-contain"
    />
  )
}

export default function ReceiptImageUpload({
  id,
  label = 'Receipt image',
  file,
  onChange,
  required = true,
  disabled = false,
  invalid = false,
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const hasPreview = file && !getPaymentProofError(file)
  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="ui-label block leading-5">
        {label}
        {required && (
          <span className="ml-1 text-red-700" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div
        className={`relative mt-1.5 flex min-h-36 items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-[border-color,background-color] focus-within:border-cyan focus-within:ring-3 focus-within:ring-cyan/15 has-[:disabled]:opacity-50 ${invalid ? 'border-red-500 bg-red-50/50' : 'border-cyan/40 bg-cyan/[.035] hover:border-cyan hover:bg-cyan/[.07]'}`}
      >
        {hasPreview ? (
          <ReceiptPreview file={file} />
        ) : (
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cyan/10 text-ocean"
            aria-hidden="true"
          >
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5" />
            </svg>
          </span>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">
            {file ? 'Receipt image selected' : 'Upload a photo of your receipt'}
          </p>
          <p className="mt-1 break-all text-xs leading-relaxed text-ink/60" id={hintId}>
            {file ? file.name : 'Choose a clear photo or screenshot of your payment receipt.'}
          </p>
          <span className="mt-3 inline-flex rounded-lg border border-ink/15 bg-white px-3 py-2 text-xs font-semibold text-ocean">
            {file ? 'Change image' : 'Choose image'}
          </span>
        </div>
        <input
          id={inputId}
          aria-label={label}
          aria-describedby={hintId}
          aria-invalid={invalid}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={required}
          disabled={disabled}
          onChange={onChange}
        />
      </div>
      <p className="mt-2 text-xs text-ink/55">
        JPEG, PNG or WebP · Up to 5 MB. Selecting an image does not submit it.
      </p>
    </div>
  )
}
