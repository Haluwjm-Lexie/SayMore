'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Check, RotateCcw, Volume2, X } from 'lucide-react';
import { StatusBar } from '@/components/StatusBar';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { useApp } from '@/lib/store';
import { bookById, wordsByBook } from '@/data/words';
import { speak } from '@/lib/speech';
import { cn } from '@/lib/utils';

type Phase = 'card' | 'quiz' | 'done';

const CARD_COUNT = 10;
const QUIZ_COUNT = 5;

export default function WordStudyPage() {
  const params = useParams<{ bookId: string }>();
  const book = bookById(params.bookId);
  const all = wordsByBook(book.id);
  const learnWord = useApp((s) => s.learnWord);
  const completeWord = useApp((s) => s.completeWord);
  const wordProgress = useApp((s) => s.wordProgress);

  const [offset, setOffset] = useState(0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [phase, setPhase] = useState<Phase>('card');
  const [quizIndex, setQuizIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const session = useMemo(() => {
    if (all.length === 0) return [];
    const start = offset % all.length;
    const rotated = [...all.slice(start), ...all.slice(0, start)];
    return rotated.slice(0, Math.min(CARD_COUNT, all.length));
  }, [all, offset]);

  const quizWords = session.slice(0, Math.min(QUIZ_COUNT, session.length));
  const current = session[index];
  const quizWord = quizWords[quizIndex];

  const options = useMemo(() => {
    if (!quizWord) return [];
    const others = all.filter((w) => w.id !== quizWord.id);
    const picks = [0, 1, 2].map((n) => others[(n * 7 + quizIndex * 3 + 1) % Math.max(1, others.length)]).filter(Boolean);
    const list = [quizWord, ...picks].map((w) => ({ id: w.id, label: w.meaning }));
    const shift = quizIndex % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [all, quizIndex, quizWord]);

  const answerCard = (known: boolean) => {
    if (!current) return;
    learnWord(current.id, known);
    if (!known) toast(`已加入复习：${current.word}`);
    if (index + 1 >= session.length) {
      setPhase('quiz');
      setQuizIndex(0);
      setPicked(null);
      setRevealed(false);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  };

  const pick = (id: string) => {
    if (picked !== null || !quizWord) return;
    const idx = options.findIndex((o) => o.id === id);
    setPicked(idx);
    if (id === quizWord.id) {
      setScore((s) => s + 1);
      learnWord(quizWord.id, true);
    } else {
      learnWord(quizWord.id, false);
    }
  };

  const nextQuiz = () => {
    if (quizIndex + 1 >= quizWords.length) {
      completeWord(session.length);
      setPhase('done');
      return;
    }
    setQuizIndex((i) => i + 1);
    setPicked(null);
  };

  const restart = () => {
    setOffset((o) => o + CARD_COUNT);
    setIndex(0);
    setRevealed(false);
    setPhase('card');
    setQuizIndex(0);
    setPicked(null);
    setScore(0);
  };

  const totalSteps = session.length + quizWords.length;
  const doneSteps = phase === 'card' ? index : phase === 'quiz' ? session.length + quizIndex : totalSteps;
  const pct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;

  if (all.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <div className="flex items-center px-4 pt-1">
          <Link href="/words" aria-label="返回" className="press rounded-full p-1">
            <ArrowLeft size={22} />
          </Link>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="text-[44px]">📚</div>
          <div className="mt-3 text-[16px] font-semibold">这本词书还在准备</div>
          <p className="mt-1 text-[12px] text-ink3">先去「雅思核心」看看，已经放好例句了。</p>
          <Link href="/words/ielts-core" className="mt-4">
            <Button size="md">去雅思核心</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <div className="flex items-center gap-3 px-4 pb-2 pt-1">
        <Link href="/words" aria-label="返回" className="press -ml-1 rounded-full p-1">
          <ArrowLeft size={22} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-medium">{book.name}</div>
          <div className="text-[10px] text-ink3">
            {phase === 'card' ? `新词 ${Math.min(index + 1, session.length)} / ${session.length}` : phase === 'quiz' ? `巩固 ${Math.min(quizIndex + 1, quizWords.length)} / ${quizWords.length}` : '本组完成'}
          </div>
        </div>
        <span className="num text-[12px] text-ink3">{pct}%</span>
      </div>
      <div className="mx-4 mb-3 h-1.5 overflow-hidden rounded-full bg-[#EFEDE6]">
        <div className="h-full rounded-full bg-[#3FC35F] transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>

      {phase === 'card' && current && (
        <div className="flex flex-1 flex-col px-4 pb-5">
          <div className="flex flex-1 flex-col items-center justify-center rounded-[22px] bg-white px-6 py-8 shadow-card">
            <button
              aria-label="朗读单词"
              onClick={() => speak(current.word, { accent: 'en-US', speed: 0.85 })}
              className="press flex h-11 w-11 items-center justify-center rounded-full bg-[#F3FBE4] text-[#37B85B]"
            >
              <Volume2 size={20} />
            </button>
            <div className="mt-4 text-center text-[38px] font-semibold leading-tight tracking-tight">{current.word}</div>
            <div className="mt-1.5 text-[14px] text-ink3">{current.phonetic}</div>

            {revealed ? (
              <div className="rise-in mt-6 w-full text-center">
                <div className="text-[17px] font-medium text-ink">{current.meaning}</div>
                <div className="mt-4 rounded-[14px] bg-[#F7F6F3] px-4 py-3 text-left">
                  <div className="text-[14px] leading-[22px] text-ink">{current.example}</div>
                  <div className="mt-1 text-[12px] leading-5 text-ink3">{current.exampleCn}</div>
                </div>
                {current.collocation && (
                  <div className="mt-2 text-[11px] text-ink3">搭配：{current.collocation}</div>
                )}
                {wordProgress[current.id] && (
                  <div className="mt-2 text-[10px] text-[#2E9E4C]">
                    已复习 {wordProgress[current.id].correct} 次 · 状态 {wordProgress[current.id].state === 2 ? '已掌握' : '学习中'}
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setRevealed(true)} className="press mt-8 rounded-full bg-[#F4F2EC] px-5 py-2 text-[12px] text-ink2">
                轻点查看释义
              </button>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <Button variant="secondary" block size="md" onClick={() => answerCard(false)}>
              不认识
            </Button>
            <Button block size="md" variant="green" onClick={() => answerCard(true)}>
              <Check size={15} /> 认识
            </Button>
          </div>
          <p className="mt-2 text-center text-[10px] text-ink3">
            不认识的词会自动进入复习队列，明天再见到它
          </p>
        </div>
      )}

      {phase === 'quiz' && quizWord && (
        <div className="scroll-y flex-1 px-4 pb-5">
          <div className="mt-2 rounded-[20px] bg-white p-5 shadow-card">
            <div className="text-[11px] text-ink3">选择正确的中文释义</div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[28px] font-semibold leading-tight">{quizWord.word}</span>
              <button
                aria-label="朗读"
                onClick={() => speak(quizWord.word, { accent: 'en-US', speed: 0.85 })}
                className="press text-[#37B85B]"
              >
                <Volume2 size={16} />
              </button>
            </div>
            <div className="text-[12px] text-ink3">{quizWord.phonetic}</div>

            <div className="mt-5 flex flex-col gap-2">
              {options.map((o) => {
                const isRight = o.id === quizWord.id;
                const isPicked = picked !== null && options[picked]?.id === o.id;
                return (
                  <button
                    key={o.id}
                    onClick={() => pick(o.id)}
                    className={cn(
                      'press flex min-h-[48px] items-center justify-between rounded-[12px] border px-3.5 py-2 text-left text-[13px] leading-5 transition',
                      picked === null
                        ? 'border-lineStrong bg-white'
                        : isRight
                          ? 'border-[#7FD79A] bg-[#F0FBF3] text-[#1B7A39]'
                          : isPicked
                            ? 'border-[#F3B4B4] bg-[#FFF3F3] text-[#B33A3A]'
                            : 'border-line bg-white text-ink3',
                    )}
                  >
                    <span>{o.label}</span>
                    {picked !== null && isRight && <Check size={16} />}
                    {picked !== null && isPicked && !isRight && <X size={16} />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="rise-in mt-3 rounded-[10px] bg-[#F7F6F3] px-3 py-2.5 text-[12px] leading-5 text-ink2">
                {options[picked]?.id === quizWord.id ? '答对了！' : `正确答案：${quizWord.meaning}`}
                <button
                  onClick={() => speak(quizWord.example, { accent: 'en-US', speed: 0.95 })}
                  className="ml-1 text-[#37B85B]"
                >
                  听例句
                </button>
              </div>
            )}
          </div>

          <div className="mt-3">
            <Button block onClick={nextQuiz} disabled={picked === null}>
              {quizIndex + 1 === quizWords.length ? '查看本组结果' : '下一题'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="text-[54px]">{score >= 4 ? '🏆' : score >= 3 ? '👏' : '💪'}</div>
          <div className="mt-2 text-[20px] font-semibold">本组完成</div>
          <div className="mt-1 text-[13px] text-ink3">
            学了 {session.length} 个词，选择题答对 {score} / {quizWords.length}
          </div>
          <div className="mt-5 grid w-full grid-cols-2 gap-2">
            <div className="rounded-[14px] bg-white py-3 text-center shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
              <div className="num text-[22px] font-semibold">{session.length}</div>
              <div className="text-[11px] text-ink3">今日新词</div>
            </div>
            <div className="rounded-[14px] bg-white py-3 text-center shadow-[0_1px_6px_rgba(20,20,20,0.04)]">
              <div className="num text-[22px] font-semibold">{all.length - session.length}</div>
              <div className="text-[11px] text-ink3">本词书剩余</div>
            </div>
          </div>
          <div className="mt-5 flex w-full gap-2">
            <Button variant="secondary" block size="md" onClick={restart}>
              <RotateCcw size={15} /> 再来一组
            </Button>
            <Link href="/words" className="flex-1">
              <Button block size="md">返回词书</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
