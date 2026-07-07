import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-slate-500">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Đang phát triển</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Module này sẽ được triển khai trong các sprint tiếp theo theo roadmap checklist.
        </CardContent>
      </Card>
    </div>
  );
}
