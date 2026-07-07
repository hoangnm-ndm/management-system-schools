import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  School,
  BookOpen,
  Users,
  GraduationCap,
  ClipboardList,
  Calendar,
  FileBarChart,
  Upload,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/auth-context';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: 'super' | 'school';
  permission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: 'school' },
  { to: '/platform/schools', label: 'Trường học', icon: School, roles: 'super' },
  { to: '/catalog', label: 'Danh mục', icon: BookOpen, roles: 'school', permission: 'catalog:read' },
  { to: '/students', label: 'Học sinh', icon: Users, roles: 'school', permission: 'student:read' },
  { to: '/teachers', label: 'Giáo viên', icon: GraduationCap, roles: 'school', permission: 'teacher:read' },
  { to: '/academic', label: 'Học tập', icon: ClipboardList, roles: 'school', permission: 'grade:read' },
  { to: '/timetable', label: 'Thời khóa biểu', icon: Calendar, roles: 'school', permission: 'timetable:read' },
  { to: '/reports', label: 'Báo cáo', icon: FileBarChart, roles: 'school', permission: 'report:read' },
  { to: '/import', label: 'Import', icon: Upload, roles: 'school', permission: 'import:write' },
];

export function Sidebar() {
  const { user, logout, hasPermission, isSuperAdmin } = useAuth();

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.roles === 'super') return isSuperAdmin;
    if (item.roles === 'school') return !isSuperAdmin;
    if (item.permission) return hasPermission(item.permission);
    return true;
  });

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4">
        <h1 className="text-base font-bold text-blue-900">SMS</h1>
        <p className="truncate text-xs text-slate-500">
          {user?.school?.name ?? 'Quản trị hệ thống'}
        </p>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2 px-3">
          <p className="truncate text-sm font-medium">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
