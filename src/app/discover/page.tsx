import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ToolIconGrid } from '@/components/ToolIcon';
import { RoleCardLink } from '@/components/role/RoleCard';
import { roles } from '@/data/roles';
import { toolGrid } from '@/data/tools';

export default function DiscoverPage() {
  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="scroll-y flex-1 px-4 pb-8">
        <SectionHeader title="工具" moreHref="/tools" />
        <ToolIconGrid
          items={toolGrid.map((t) => ({
            code: t.code,
            label: t.short,
            icon: t.icon,
            gradient: t.gradient,
          }))}
        />

        <SectionHeader title="角色" className="mb-3 mt-7" />
        <div className="flex flex-col gap-4">
          {roles.map((role) => (
            <RoleCardLink key={role.id} role={role} />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-1 text-[11px] text-ink3">
          <span>内容由 AI 生成</span>
          <span>·</span>
          <span>角色均为虚拟人设</span>
        </div>
      </div>
      <TabBar active="discover" />
    </div>
  );
}
