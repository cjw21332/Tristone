import { Tabs as Root, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';

interface TabsProps<T extends string> {
  tabs: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}

/** Controlled segmented tab bar (content is rendered by the caller). */
export default function Tabs<T extends string>({ tabs, value, onChange, label }: TabsProps<T>) {
  return (
    <Root value={value} onValueChange={(v) => onChange(v as T)}>
      <TabsList aria-label={label} className="h-auto flex-wrap">
        {tabs.map((t) => (
          <TabsTrigger key={t} value={t} className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            {t}
          </TabsTrigger>
        ))}
      </TabsList>
    </Root>
  );
}
