'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { RoleCard } from '@/components/role/RoleCard';
import { Chip } from '@/components/ui/Chip';
import { Sheet } from '@/components/ui/Sheet';
import { EmptyState } from '@/components/ui/Skeleton';
import { roles, roleCategories } from '@/data/roles';
import { useApp } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const levels = ['全部难度', '入门', '初级', '中级', '进阶'];
const accents = ['全部口音', '美音', '英音', '澳音'];
const styles = ['全部风格', '温柔纠错', '严格考官', '轻松聊天', '毒舌吐槽'];

export default function RolesPage() {
  const router = useRouter();
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState(levels[0]);
  const [accent, setAccent] = useState(accents[0]);
  const [style, setStyle] = useState(styles[0]);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const isPro = useApp((s) => s.isPro);

  const list = useMemo(() => {
    const mapLevel: Record<string, string> = { 入门: 'zero', 初级: 'beginner', 中级: 'intermediate', 进阶: 'advanced' };
    const mapAccent: Record<string, string> = { 美音: 'en-US', 英音: 'en-GB', 澳音: 'en-AU' };
    return roles.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (level !== levels[0] && r.level !== mapLevel[level]) return false;
      if (accent !== accents[0] && r.accent !== mapAccent[accent]) return false;
      if (style !== styles[0]) {
        const s = {
          温柔纠错: ['lisa', 'alice', 'sally'],
          严格考官: ['dylan', 'emily'],
          轻松聊天: ['mira', 'bella', 'bob', 'doki', 'cookie', 'luke', 'alicia'],
          毒舌吐槽: ['jessica'],
        }[style] ?? [];
        if (!s.includes(r.id)) return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!`${r.name} ${r.tags.join(' ')} ${r.intro}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [category, level, accent, style, query]);

  const openChat = (roleId: string, pro: boolean) => {
    if (pro && !isPro) {
      router.push('/paywall?placement=role_lock');
      return;
    }
    router.push(`/chat/${roleId}?source=role`);
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-2 pt-1">
        <h1 className="text-[22px] font-bold">角色</h1>
        <button
          onClick={() => setSearchOpen((v) => !v)}
          aria-label="搜索角色"
          className="press flex h-9 w-9 items-center justify-center rounded-full text-ink"
        >
          <Search size={21} />
        </button>
      </div>

      {searchOpen && (
        <div className="mx-4 mb-2 flex h-10 items-center gap-2 rounded-full bg-white px-3.5 ring-1 ring-line">
          <Search size={16} className="text-ink3" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索角色名、标签，如「雅思」「零基础」"
            className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-ink3"
          />
          {query && (
            <button aria-label="清空搜索" onClick={() => setQuery('')} className="text-ink3">
              <X size={15} />
            </button>
          )}
        </div>
      )}

      <div className="scroll-x flex gap-2 px-4 pb-2">
        {roleCategories.map((c) => (
          <Chip key={c.key} active={category === c.key} onClick={() => setCategory(c.key)}>
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="flex items-center gap-2 px-4 pb-3 pt-1">
        <button
          onClick={() => setFilterOpen(true)}
          className="press flex h-8 items-center gap-1 rounded-full bg-white px-3 text-[12px] text-ink2 ring-1 ring-line"
        >
          <SlidersHorizontal size={13} />
          筛选
          {(level !== levels[0] || accent !== accents[0] || style !== styles[0]) && (
            <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-[#37B85B]" />
          )}
        </button>
        {[level, accent, style].filter((v, i) => v !== [levels[0], accents[0], styles[0]][i]).map((v) => (
          <span key={v} className="rounded-full bg-[#EAF6D8] px-2.5 py-1 text-[11px] text-[#4C6A20]">
            {v}
          </span>
        ))}
        <span className="ml-auto text-[11px] text-ink3">{list.length} 个角色</span>
      </div>

      <div className="scroll-y flex-1 px-4 pb-6">
        {list.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="没有找到，试试 Charlie？"
            desc="换个筛选条件，或搜索更宽泛的关键词"
            action={
              <button
                onClick={() => {
                  setCategory('all');
                  setLevel(levels[0]);
                  setAccent(accents[0]);
                  setStyle(styles[0]);
                  setQuery('');
                }}
                className="rounded-full bg-primary px-5 py-2 text-[13px] font-medium"
              >
                重置筛选
              </button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3.5">
            {list.map((role) => (
              <div key={role.id} className={cn('relative', role.isPro && 'pt-0')}>
                <div
                  role="button"
                  tabIndex={0}
                  className="press block w-full cursor-pointer text-left"
                  onClick={() => openChat(role.id, role.isPro)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openChat(role.id, role.isPro);
                    }
                  }}
                >
                  <RoleCard role={role} />
                </div>
                {role.isPro && (
                  <span className="pointer-events-none absolute right-3 top-3 z-[4] rounded-[4px] bg-gradient-to-b from-[#F3DCA3] to-[#DDB967] px-1.5 py-[1px] text-[9px] font-bold text-[#4A3410]">
                    PRO
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 text-center text-[11px] text-ink3">角色人设由 AI 生成 · 已通过内容审核</div>
      </div>

      <Sheet open={filterOpen} onClose={() => setFilterOpen(false)} title="筛选角色">
        <FilterGroup label="难度" options={levels} value={level} onChange={setLevel} />
        <FilterGroup label="口音" options={accents} value={accent} onChange={setAccent} />
        <FilterGroup label="纠错风格" options={styles} value={style} onChange={setStyle} />
        <button
          onClick={() => setFilterOpen(false)}
          className="press-sm mt-2 h-12 w-full rounded-full bg-primary text-[16px] font-semibold"
        >
          查看 {list.length} 个角色
        </button>
      </Sheet>

      <TabBar active="roles" />
    </div>
  );
}

function FilterGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mb-4">
      <div className="mb-2 text-[13px] text-ink2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} size="sm" active={value === o} onClick={() => onChange(o)}>
            {o}
          </Chip>
        ))}
      </div>
    </div>
  );
}
