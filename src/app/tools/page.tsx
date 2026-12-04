'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, X } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { TabBar } from '@/components/TabBar';
import { Chip } from '@/components/ui/Chip';
import { ToolCard } from '@/components/ToolIcon';
import { EmptyState } from '@/components/ui/Skeleton';
import { ProBanner } from '@/components/ProBanner';
import { tools, toolCategories } from '@/data/tools';

export default function ToolsPage() {
  const [category, setCategory] = useState<string>('全部');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const list = useMemo(() => {
    return tools.filter((t) => {
      if (category !== '全部' && t.category !== category) return false;
      if (query.trim() && !`${t.title}${t.subtitle}`.includes(query.trim())) return false;
      return true;
    });
  }, [category, query]);

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-2 pt-1">
        <div className="flex items-center gap-2">
          <Link href="/discover" aria-label="返回" className="press -ml-1 rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-[20px] font-semibold">工具</h1>
        </div>
        <button onClick={() => setSearchOpen((v) => !v)} aria-label="搜索工具" className="press p-1">
          <Search size={20} />
        </button>
      </div>

      {searchOpen && (
        <div className="mx-4 mb-2 flex h-10 items-center gap-2 rounded-full bg-white px-3.5 ring-1 ring-line">
          <Search size={16} className="text-ink3" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索工具，如「作文」「俚语」"
            className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-ink3"
          />
          {query && (
            <button aria-label="清空" onClick={() => setQuery('')} className="text-ink3">
              <X size={15} />
            </button>
          )}
        </div>
      )}

      <div className="scroll-x flex gap-2 px-4 pb-3">
        {toolCategories.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
            {c}
          </Chip>
        ))}
      </div>

      <div className="scroll-y flex-1 px-4 pb-24">
        {list.length === 0 ? (
          <EmptyState emoji="🧰" title="工具准备中" desc="换个关键词或分类试试" />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {list.map((t) => (
              <ToolCard key={t.code} tool={t} />
            ))}
          </div>
        )}
      </div>

      <ProBanner />
      <TabBar active="home" />
    </div>
  );
}
