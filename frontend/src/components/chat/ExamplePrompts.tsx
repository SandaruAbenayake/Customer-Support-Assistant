interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

const PROMPTS = [
  'How can I reset my password?',
  'Where can I track my order shipment?',
  'I need help with a refund request.',
  'Why was I charged on my last invoice?',
];

export function ExamplePrompts({ onSelect, disabled = false }: ExamplePromptsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className="rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 text-left text-sm text-slate-700 transition hover:border-teal-600 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
