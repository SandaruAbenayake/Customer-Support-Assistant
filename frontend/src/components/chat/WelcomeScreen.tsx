import { MessageSquareText } from 'lucide-react';
import { ExamplePrompts } from './ExamplePrompts';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
}

export function WelcomeScreen({ onSelectPrompt, disabled }: WelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
      <div className="mb-8 flex flex-col items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
          <MessageSquareText className="h-5 w-5" aria-hidden />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          How can we help today?
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
          Ask about accounts, billing, shipping, or refunds. Responses are generated
          by a mock AI service for local development.
        </p>
      </div>
      <ExamplePrompts onSelect={onSelectPrompt} disabled={disabled} />
    </div>
  );
}
