import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiResponse, School } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SchoolsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['schools'],
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<School[]>>('/platform/schools');
      return res.data;
    },
  });

  if (isLoading) return <p className="text-slate-500">Đang tải...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Quản lý trường học</h3>
        <p className="text-slate-500">Danh sách tenant trong hệ thống</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(data ?? []).map((school) => (
          <Card key={school.id}>
            <CardHeader>
              <CardTitle>{school.name}</CardTitle>
              <p className="text-sm text-slate-500">{school.code}</p>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>Loại: {school.schoolType}</p>
              <p>Trạng thái: {school.isActive ? 'Hoạt động' : 'Ngưng'}</p>
              {school.address && <p className="text-slate-500">{school.address}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
