interface GenderOptionLabelProps {
  iconSrc: string
  label: string
}

function GenderOptionLabel({ iconSrc, label }: GenderOptionLabelProps) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <img
        src={iconSrc}
        alt=""
        aria-hidden="true"
        className="size-4 shrink-0 select-none"
      />
      <span className="truncate">{label}</span>
    </span>
  )
}

export default GenderOptionLabel
