import * as Icons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

function toPascal(name: string): string {
  return name
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join('');
}

export interface GameIconProps extends Omit<LucideProps, 'ref'> {
  name: string;
}

export function GameIcon({ name, className = 'w-4 h-4 shrink-0', ...rest }: GameIconProps) {
  const pascal = toPascal(name);
  const Map = Icons as unknown as Record<string, React.ComponentType<LucideProps>>;
  const Comp = Map[pascal] ?? Icons.Circle;
  return <Comp className={className} aria-hidden="true" {...rest} />;
}
