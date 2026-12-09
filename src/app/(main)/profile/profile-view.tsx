"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
import Link from "next/link";
import { TopBar } from "@/components/nav/top-bar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  User,
  Settings,
  Trophy,
  Moon,
  RotateCcw,
  Play,
  Trash2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Lock,
  Target,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Clock,
  Database,
} from "lucide-react";
import {
  updateProfile,
  changePassword,
  resetQuizAttempts,
  resetAllQuizAttempts,
  type PerformanceAnalysis,
} from "@/app/actions/profile";
import {
  deleteExamAttempt,
  deleteAllExamAttempts,
  type ExamPerformance,
} from "@/app/actions/exam";
import { formatDate } from "@/lib/utils";

interface UserProfileData {
  displayName: string;
  bio: string;
  studyTarget: string;
  hasCustomPassword: boolean;
}

interface ProfileViewProps {
  profile: UserProfileData;
  analysis: PerformanceAnalysis;
  examAnalysis: ExamPerformance;
}

export function ProfileView({ profile, analysis, examAnalysis }: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<"analysis" | "exams" | "settings">("analysis");
  const [isPending, startTransition] = useTransition();

  // Profile Edit State
  const [name, setName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [target, setTarget] = useState(profile.studyTarget);
  const [profileMessage, setProfileMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Reset Modal State
  const [quizToReset, setQuizToReset] = useState<{ id: string; title: string } | null>(null);
  const [showResetAllModal, setShowResetAllModal] = useState(false);

  // Exam History Delete State
  const [examToDelete, setExamToDelete] = useState<{ id: string; label: string } | null>(null);
  const [showDeleteAllExamsModal, setShowDeleteAllExamsModal] = useState(false);

  // Filter State for Set Latihan
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "attempted" | "unattempted">("all");
  const [visibleCount, setVisibleCount] = useState(6);

  const unattemptedCount = analysis.totalQuizzes - analysis.attemptedQuizzes;

  const subjects = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const item of analysis.items) {
      const existing = map.get(item.subjectId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.subjectId, {
          id: item.subjectId,
          name: item.subjectName,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [analysis.items]);

  const filteredAnalysisItems = useMemo(() => {
    return analysis.items.filter((item) => {
      if (selectedSubject !== "all" && item.subjectId !== selectedSubject) return false;
      if (statusFilter === "attempted" && item.totalAttempts === 0) return false;
      if (statusFilter === "unattempted" && item.totalAttempts > 0) return false;
      return true;
    });
  }, [analysis.items, selectedSubject, statusFilter]);

  useEffect(() => {
    setVisibleCount(6);
  }, [selectedSubject, statusFilter]);

  const visibleItems = filteredAnalysisItems.slice(0, visibleCount);
  const hasMoreItems = filteredAnalysisItems.length > visibleCount;

  function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileMessage(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("displayName", name);
      formData.set("bio", bio);
      formData.set("studyTarget", target);

      const res = await updateProfile(formData);
      if (res?.error) {
        setProfileMessage({ type: "error", text: res.error });
      } else {
        setProfileMessage({ type: "success", text: "Profil berhasil diperbarui." });
      }
    });
  }

  function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordMessage(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("currentPassword", currentPassword);
      formData.set("newPassword", newPassword);
      formData.set("confirmPassword", confirmPassword);

      const res = await changePassword(formData);
      if (res?.error) {
        setPasswordMessage({ type: "error", text: res.error });
      } else {
        setPasswordMessage({ type: "success", text: "Password berhasil diganti." });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });
  }

  function handleConfirmResetSingle() {
    if (!quizToReset) return;
    startTransition(async () => {
      await resetQuizAttempts(quizToReset.id);
      setQuizToReset(null);
    });
  }

  function handleConfirmResetAll() {
    startTransition(async () => {
      await resetAllQuizAttempts();
      setShowResetAllModal(false);
    });
  }

  function handleConfirmDeleteExam() {
    if (!examToDelete) return;
    startTransition(async () => {
      await deleteExamAttempt(examToDelete.id);
      setExamToDelete(null);
    });
  }

  function handleConfirmDeleteAllExams() {
    startTransition(async () => {
      await deleteAllExamAttempts();
      setShowDeleteAllExamsModal(false);
    });
  }

  return (
    <>
      <TopBar title="Profil & Pencapaian" contentClassName="max-w-lg md:max-w-3xl" />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-4 md:max-w-3xl">
        {/* Header Profil Singkat */}
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-100 dark:bg-primary-950/50 text-primary-700 dark:text-primary-300 font-bold text-xl select-none">
              {profile.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">
                {profile.displayName}
              </h2>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">
                {profile.bio}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-xs text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950/50 rounded-lg px-2.5 py-1">
                <Target size={14} className="shrink-0 text-primary-600 dark:text-primary-400" />
                <span className="truncate">{profile.studyTarget}</span>
              </div>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-gray-100 dark:border-gray-800 pt-3">
            <button
              type="button"
              onClick={() => setActiveTab("analysis")}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "analysis"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <Trophy size={16} />
              <span className="truncate">Pencapaian</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("exams")}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "exams"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <GraduationCap size={16} />
              <span className="truncate">Ujian</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <Settings size={16} />
              <span className="truncate">Akun</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PENCAPAIAN & ANALISIS HASIL LATIHAN */}
        {activeTab === "analysis" && (
          <div className="flex flex-col gap-4">
            {/* Kartu Ringkasan Metrik */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Tingkat Kelulusan</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-primary-700 dark:text-primary-300">
                    {analysis.passRate}%
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">lolos</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className="h-full bg-primary-600 rounded-full transition-all"
                    style={{ width: `${analysis.passRate}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-gray-400 dark:text-gray-500">
                  {analysis.attemptedQuizzes > 0
                    ? `Dari ${analysis.attemptedQuizzes} set yang dikerjakan`
                    : "Belum ada latihan dikerjakan"}
                </p>
              </Card>

              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Status Lolos</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-green-700 dark:text-green-400">
                    {analysis.passedQuizzes}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    / {analysis.attemptedQuizzes} dikerjakan
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                  {unattemptedCount > 0
                    ? `${unattemptedCount} set belum dikerjakan`
                    : "Semua set sudah dikerjakan"}
                </p>
              </Card>

              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Rata-rata Nilai</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {analysis.averageScore}
                </p>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                  Dari {analysis.attemptedQuizzes} set yang dikerjakan
                </p>
              </Card>

              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Percobaan</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {analysis.totalAttempts}
                </p>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                  Dari {analysis.attemptedQuizzes} set yang dikerjakan
                </p>
              </Card>
            </div>

            {/* Banner Kriteria Lolos */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-800/50 p-3.5 text-xs text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-gray-900 dark:text-gray-100">Kriteria Evaluasi: </span>
              Latihan dinyatakan <span className="font-semibold text-green-700 dark:text-green-400">Lolos</span> apabila nilai hasil latihan terbaru mencapai minimal <span className="font-semibold text-gray-900 dark:text-gray-100">80% benar</span>. Persentase kelulusan dihitung dari set latihan yang sudah dikerjakan, bukan seluruh set. Kamu dapat menjalankan latihan lagi kapan saja untuk memperbarui nilai, atau mereset hasil menggunakan tombol di bawah.
            </div>

            {/* Daftar Set Latihan & Status Kelulusan */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                  Hasil per Set Latihan
                </h3>
                {analysis.totalAttempts > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowResetAllModal(true)}
                    className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 font-medium flex items-center gap-1 cursor-pointer py-1"
                  >
                    <Trash2 size={13} />
                    Reset Semua
                  </button>
                )}
              </div>

              {/* Filter Pills per Matkul / Mapel */}
              {subjects.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject("all")}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      selectedSubject === "all"
                        ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                        : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    Semua ({analysis.items.length})
                  </button>
                  {subjects.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubject(sub.id)}
                      className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                        selectedSubject === sub.id
                          ? "bg-primary-600 text-white"
                          : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      {sub.name} ({sub.count})
                    </button>
                  ))}
                </div>
              )}

              {/* Filter status pengerjaan */}
              <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
                {([
                  { key: "all", label: `Semua (${analysis.totalQuizzes})` },
                  { key: "attempted", label: `Sudah dikerjakan (${analysis.attemptedQuizzes})` },
                  { key: "unattempted", label: `Belum dikerjakan (${unattemptedCount})` },
                ] as const).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setStatusFilter(option.key)}
                    className={`min-h-[44px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      statusFilter === option.key
                        ? "bg-primary-600 text-white"
                        : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {analysis.items.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 p-8 text-center text-sm text-gray-400 dark:text-gray-500">
                  Belum ada set latihan soal yang dibuat.
                </div>
              ) : filteredAnalysisItems.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 p-8 text-center text-sm text-gray-400 dark:text-gray-500">
                  {statusFilter === "attempted"
                    ? "Belum ada set latihan yang dikerjakan pada filter ini."
                    : statusFilter === "unattempted"
                      ? "Semua set latihan pada filter ini sudah dikerjakan."
                      : "Tidak ada set latihan pada mata kuliah ini."}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {visibleItems.map((quiz) => (
                    <Card key={quiz.id} className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wide">
                            {quiz.subjectName}
                          </span>
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mt-0.5 line-clamp-2 break-words [overflow-wrap:anywhere]">
                            {quiz.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {quiz.questionCount} soal · {quiz.totalAttempts} kali dicoba
                          </p>
                        </div>

                        {quiz.status === "passed" && (
                          <Badge variant="success" className="shrink-0 flex items-center gap-1 font-semibold">
                            <CheckCircle2 size={12} />
                            Lolos ({quiz.latestScore})
                          </Badge>
                        )}
                        {quiz.status === "failed" && (
                          <Badge variant="warning" className="shrink-0 flex items-center gap-1 font-semibold">
                            <AlertCircle size={12} />
                            Skor {quiz.latestScore} (&lt;80)
                          </Badge>
                        )}
                        {quiz.status === "unattempted" && (
                          <Badge variant="secondary" className="shrink-0 flex items-center gap-1">
                            <HelpCircle size={12} />
                            Belum Ada Nilai
                          </Badge>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-2.5">
                        <span className="text-[11px] text-gray-400 dark:text-gray-500">
                          {quiz.latestDate ? formatDate(quiz.latestDate) : "Belum dikerjakan"}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {quiz.totalAttempts > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs px-2 min-h-[36px]"
                              onClick={() => setQuizToReset({ id: quiz.id, title: quiz.title })}
                            >
                              <RotateCcw size={13} className="mr-1" />
                              Reset
                            </Button>
                          )}

                          <Link href={`/quiz/${quiz.id}/play`}>
                            <Button size="sm" className="min-h-[36px] text-xs gap-1 font-medium">
                              {quiz.totalAttempts > 0 ? (
                                <>
                                  <RotateCcw size={13} />
                                  Ulangi
                                </>
                              ) : (
                                <>
                                  <Play size={13} />
                                  Mulai
                                </>
                              )}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  ))}

                  {hasMoreItems && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setVisibleCount(filteredAnalysisItems.length)}
                      className="w-full min-h-[44px] text-xs gap-1.5"
                    >
                      <ChevronDown size={15} />
                      Tampilkan semua ({filteredAnalysisItems.length} set)
                    </Button>
                  )}
                  {!hasMoreItems && filteredAnalysisItems.length > 6 && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setVisibleCount(6)}
                      className="w-full min-h-[44px] text-xs gap-1.5 text-gray-500 dark:text-gray-400"
                    >
                      <ChevronUp size={15} />
                      Ringkas daftar
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: RIWAYAT SIMULASI UJIAN */}
        {activeTab === "exams" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Ujian</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {examAnalysis.totalExams}
                </p>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                  simulasi selesai
                </p>
              </Card>

              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Rata-rata</p>
                <p className="mt-1 text-2xl font-bold text-primary-700 dark:text-primary-300">
                  {examAnalysis.averageScore}
                </p>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                  dari semua ujian
                </p>
              </Card>

              <Card className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Terbaik</p>
                <p className="mt-1 text-2xl font-bold text-green-700 dark:text-green-400">
                  {examAnalysis.bestScore ?? "—"}
                </p>
                <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                  nilai tertinggi
                </p>
              </Card>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-800/50 p-3.5 text-xs text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-gray-900 dark:text-gray-100">Simulasi Ujian: </span>
              soal diambil acak dari latihan yang dipilih dan dibagi rata. Ujian dinyatakan{" "}
              <span className="font-semibold text-green-700 dark:text-green-400">Lulus</span> bila
              nilai mencapai minimal{" "}
              <span className="font-semibold text-gray-900 dark:text-gray-100">80</span>. Riwayat di
              bawah menyimpan nilai, jumlah benar, dan waktu pengerjaan setiap ujian.
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                  Riwayat Simulasi Ujian
                </h3>
                <div className="flex items-center gap-1.5">
                  {examAnalysis.items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowDeleteAllExamsModal(true)}
                      className="flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={13} />
                      Hapus semua
                    </button>
                  )}
                  <Link href="/exam">
                    <Button size="sm" variant="outline" className="min-h-[36px] text-xs gap-1.5">
                      <GraduationCap size={14} />
                      Ujian Baru
                    </Button>
                  </Link>
                </div>
              </div>

              {examAnalysis.items.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 p-8 text-center">
                  <GraduationCap size={28} className="mx-auto text-gray-300 dark:text-gray-600" />
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Belum ada simulasi ujian yang diselesaikan.
                  </p>
                  <Link href="/exam" className="mt-3 inline-block">
                    <Button size="sm" className="gap-1.5">
                      <Play size={14} />
                      Mulai Simulasi
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {examAnalysis.items.map((exam) => {
                    const examLabel =
                      exam.quizTitles.length > 0
                        ? exam.quizTitles.join(" · ")
                        : `${exam.quizCount} latihan`;
                    return (
                      <Card
                        key={exam.id}
                        className="p-4 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wide">
                              Simulasi Ujian
                            </span>
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mt-0.5 line-clamp-2 break-words [overflow-wrap:anywhere]">
                              {examLabel}
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              {exam.totalQuestions} soal · {exam.durationMinutes} menit · Benar{" "}
                              {exam.correctCount}/{exam.totalQuestions}
                            </p>
                          </div>

                          <Badge
                            variant={
                              exam.score >= 80
                                ? "success"
                                : exam.score >= 60
                                  ? "warning"
                                  : "danger"
                            }
                            className="shrink-0 flex items-center gap-1 font-semibold"
                          >
                            {exam.score >= 80 ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                            {exam.score >= 80 ? "Lulus" : "Nilai"} ({exam.score})
                          </Badge>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 dark:border-gray-800 pt-2.5">
                          <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                            <Clock size={12} />
                            {formatDate(exam.completedAt)}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setExamToDelete({ id: exam.id, label: examLabel })}
                              disabled={isPending}
                              className="text-red-500 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs px-2 min-h-[44px]"
                            >
                              <Trash2 size={13} className="mr-1" />
                              Hapus
                            </Button>
                            <Link href={`/exam/${exam.id}`}>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="min-h-[44px] text-xs gap-1 px-2 font-medium text-primary-700 dark:text-primary-300"
                              >
                                Lihat Hasil
                                <ArrowRight size={13} />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PENGATURAN AKUN */}
        {activeTab === "settings" && (
          <div className="flex flex-col gap-5">
            {/* Penyimpanan & Database */}
            <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Database size={18} className="text-primary-600 dark:text-primary-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    Penyimpanan & Database
                  </h3>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Lihat ukuran database, gambar tersimpan, gambar yang tidak tersematkan,
                  dan backup terakhir.
                </p>
                <Link href="/storage" className="mt-3 block">
                  <Button variant="outline" className="w-full min-h-[44px] gap-2">
                    <Database size={16} />
                    Buka Penyimpanan
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Tampilan */}
            <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Moon size={18} className="text-primary-600 dark:text-primary-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    Tampilan
                  </h3>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <ThemeToggle />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Preferensi tema disimpan di perangkat ini.
                </p>
              </CardContent>
            </Card>

            {/* Form Edit Profil */}
            <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <User size={18} className="text-primary-600 dark:text-primary-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    Edit Profil Singkat
                  </h3>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handleProfileSubmit} className="flex flex-col gap-3.5">
                  {profileMessage && (
                    <div
                      className={`rounded-lg p-3 text-xs font-medium ${
                        profileMessage.type === "success"
                          ? "bg-green-50 dark:bg-green-950/40 text-green-800 border border-green-200 dark:border-green-800"
                          : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800"
                      }`}
                    >
                      {profileMessage.text}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Nama Tampilan
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama kamu"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Bio Singkat / Catatan
                    </label>
                    <Textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tuliskan catatan atau moto belajarmu"
                      rows={2}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Target Belajar
                    </label>
                    <Input
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder="Contoh: Target 80% passing grade pada setiap materi"
                    />
                  </div>

                  <Button type="submit" disabled={isPending} className="mt-1 w-full min-h-[44px]">
                    Simpan Profil
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Form Ganti Password */}
            <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-primary-600 dark:text-primary-400" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    Ganti Password
                  </h3>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3.5">
                  {passwordMessage && (
                    <div
                      className={`rounded-lg p-3 text-xs font-medium ${
                        passwordMessage.type === "success"
                          ? "bg-green-50 dark:bg-green-950/40 text-green-800 border border-green-200 dark:border-green-800"
                          : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800"
                      }`}
                    >
                      {passwordMessage.text}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Password Saat Ini
                    </label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan password lama"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Password Baru (Minimal 8 Karakter)
                    </label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Masukkan password baru"
                      required
                      minLength={8}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Konfirmasi Password Baru
                    </label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang password baru"
                      required
                      minLength={8}
                    />
                  </div>

                  <Button type="submit" disabled={isPending} className="mt-1 w-full min-h-[44px]">
                    Ganti Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Reset Riwayat Quiz Tertentu */}
      {quizToReset && (
        <Dialog open onClose={() => setQuizToReset(null)} title="Reset Hasil Latihan">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Apakah kamu ingin mereset hasil dan riwayat pengerjaan untuk{" "}
              <span className="font-semibold text-gray-900 dark:text-gray-100">{quizToReset.title}</span>?
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Nilai dan catatan percobaan pada set latihan ini akan dikosongkan sehingga kamu bisa mulai menguji materi dari awal.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setQuizToReset(null)} disabled={isPending}>
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmResetSingle} disabled={isPending}>
                Reset Hasil
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Modal Konfirmasi Reset Semua Riwayat Quiz */}
      {showResetAllModal && (
        <Dialog open onClose={() => setShowResetAllModal(false)} title="Reset Semua Hasil Latihan">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Apakah kamu yakin ingin mereset seluruh riwayat latihan pada semua mata kuliah?
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">
              Tindakan ini akan menghapus semua riwayat skor latihan yang tersimpan di sistem.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowResetAllModal(false)} disabled={isPending}>
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmResetAll} disabled={isPending}>
                Ya, Reset Semua
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {/* Modal Konfirmasi Hapus Satu Riwayat Ujian */}
      {examToDelete && (
        <Dialog open onClose={() => setExamToDelete(null)} title="Hapus Riwayat Ujian">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Apakah kamu ingin menghapus riwayat simulasi ujian{" "}
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {examToDelete.label}
              </span>
              ?
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Nilai, jawaban, dan pembahasan ujian ini akan dihapus dari profil. Tindakan ini tidak
              dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setExamToDelete(null)} disabled={isPending}>
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDeleteExam} disabled={isPending}>
                Hapus Ujian
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Modal Konfirmasi Hapus Semua Riwayat Ujian */}
      {showDeleteAllExamsModal && (
        <Dialog
          open
          onClose={() => setShowDeleteAllExamsModal(false)}
          title="Hapus Semua Riwayat Ujian"
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Apakah kamu yakin ingin menghapus seluruh riwayat simulasi ujian?
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">
              Semua nilai, jawaban, dan pembahasan ujian yang tersimpan akan dihapus permanen.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setShowDeleteAllExamsModal(false)}
                disabled={isPending}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDeleteAllExams} disabled={isPending}>
                Ya, Hapus Semua
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
