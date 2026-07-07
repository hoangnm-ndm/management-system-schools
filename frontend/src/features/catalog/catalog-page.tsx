import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiResponse, SchoolYear } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface GradeLevel {
  id: string;
  name: string;
  gradeNumber: number;
  schoolLevel: string;
}

interface ClassItem {
  id: string;
  name: string;
  gradeLevel: { name: string };
  homeroomTeacher?: { fullName: string } | null;
}

interface Subject {
  id: string;
  code: string;
  name: string;
}

export function CatalogPage() {
  const { data: schoolYears } = useQuery({
    queryKey: ['school-years'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SchoolYear[]>>('/catalog/school-years');
      return data.data;
    },
  });

  const { data: gradeLevels } = useQuery({
    queryKey: ['grade-levels'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<GradeLevel[]>>('/catalog/grade-levels');
      return data.data;
    },
  });

  const { data: classes } = useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ClassItem[]>>('/catalog/classes');
      return data.data;
    },
  });

  const { data: subjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Subject[]>>('/catalog/subjects');
      return data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Danh mục</h3>
        <p className="text-slate-500">Năm học, khối, lớp, môn học</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Năm học</CardTitle></CardHeader>
          <CardContent>
            {(schoolYears ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có năm học</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {schoolYears!.map((y) => (
                  <li key={y.id} className="flex justify-between">
                    <span>{y.name}</span>
                    {y.isCurrent && <span className="text-blue-600">Hiện tại</span>}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Khối</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {(gradeLevels ?? []).map((g) => (
                <li key={g.id}>{g.name} ({g.schoolLevel})</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Lớp</CardTitle></CardHeader>
          <CardContent>
            {(classes ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có lớp</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {classes!.map((c) => (
                  <li key={c.id}>
                    {c.name} — {c.gradeLevel.name}
                    {c.homeroomTeacher && ` (GVCN: ${c.homeroomTeacher.fullName})`}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Môn học</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {(subjects ?? []).map((s) => (
                <li key={s.id}>{s.code} — {s.name}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
