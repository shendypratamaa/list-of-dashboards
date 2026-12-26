type Option<T> = { value: T; label: string };

type SentenceSelectProps<T extends string | number> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  /** Punctuation that must stay on the same line as the select. */
  after?: string;
};

/** A native select that sits inside a sentence and is as wide as its current choice. */
export function SentenceSelect<T extends string | number>({
  label,
  value,
  options,
  onChange,
  after,
}: SentenceSelectProps<T>) {
  const selected = options.find((option) => option.value === value);

  return (
    <span className="whitespace-nowrap">
      <span className="relative inline-block border-b-3 border-webbing pr-[0.8em] leading-[1.15] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-webbing hover:border-white">
        <span aria-hidden>{selected?.label}</span>
        <svg
          aria-hidden
          viewBox="0 0 12 8"
          className="absolute top-1/2 right-0 w-[0.45em] fill-none stroke-current stroke-2"
        >
          <path d="m1 1 5 5 5-5" />
        </svg>
        <select
          aria-label={label}
          value={value}
          onChange={(event) => {
            const next = options.find((option) => String(option.value) === event.target.value);
            if (next) onChange(next.value);
          }}
          className="absolute inset-0 w-full cursor-pointer text-base text-ink opacity-0"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
      {after}
    </span>
  );
}
