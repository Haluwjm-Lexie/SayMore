import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/Toast';
import { StoreBoot } from '@/components/StoreBoot';

export const metadata: Metadata = {
  title: 'SayMore 练口语',
  description: '跟人设化 AI 外教开口说英语：语音对话、逐轮纠错、双版本改写、学习报告。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#F7F6F2',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="phone-shell">
          <div className="relative flex min-h-0 flex-1 flex-col">
            <StoreBoot />
            {children}
            <Toaster />
          </div>
        </div>
      </body>
    </html>
  );
}
