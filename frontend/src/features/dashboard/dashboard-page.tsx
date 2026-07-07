import { useQuery } from '@tanstack/react-query';
import { Users, GraduationCap, BookOpen, Layers } from 'lucide-react';
import { api } from '@/lib/api';
import type { ApiResponse, CatalogSummary } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/features/auth/auth-context';

export function DashboardPage() {
  const { user } = useAuth();

  const { data: summary } = useQuery({
    queryKey: ['catalog-summary'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<CatalogSummary>>('/catalog/summary');
      return data.data;
    },
  });

  const stats = [
    { label: 'Năm học', value: summary?.schoolYears ?? 0, icon: BookOpen },
    { label: 'Khối', value: summary?.gradeLevels ?? 0, icon: Layers },
    { label: 'Lớp', value: summary?.classes ?? 0, icon: Users },
    { label: 'Môn học', value: summary?.subjects ?? 0, icon: GraduationCap },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Xin chào, {user?.fullName}</h3>
        <p className="text-slate-500">
          {user?.school?.name ?? 'Hệ thống quản trị trường học'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">{stat.label}</CardTitle>
              <stat.icon className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bắt đầu nhanh</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <p>1. Thiết lập <strong>Năm học</strong> và <strong>Học kỳ</strong> hiện tại</p>
          <p>2. Tạo <strong>Khối, Lớp, Môn học</strong></p>
          <p>3. Import hoặc thêm <strong>Học sinh, Giáo viên</strong></p>
          <p>4. Phân công giảng dạy và tạo <strong>Thời khóa biểu</strong></p>
        </CardContent>
      </Card>
    </div>
  );
}
