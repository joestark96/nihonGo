import React, { useState, useEffect, useRef } from 'react';
import { User, Flame, Zap, Heart, Gem, Database, RotateCcw, Award, CheckCircle2, Volume2, Moon, Sun, Type, Sparkles, Trophy, Target, Gift, Cloud, CloudUpload, CloudDownload, Share2, AlertCircle, Bell, Clock, Download, RefreshCw, Wrench, Unlock, Shield, ShoppingBag, BarChart3, Palette } from 'lucide-react';
import { UserProfile, Unit } from '../types';
import { sound, CHARACTER_VOICES } from '../services/sound';
import { getLocalDateKey, getDailyQuestStats, getWeeklyDailyStats } from '../utils/dateUtils';
import { NavTab } from '../components/BottomNav';
import { AudioDownloadManager } from '../components/Audio/AudioDownloadManager';
import { backupService, NihonGoBackupPayload } from '../services/backupService';
import { notificationService } from '../services/notificationService';
import { loadJlptTowerProgress, getHighestJlptRank } from './JlptTowerPage';
import { ConfirmModal } from '../components/UI/ConfirmModal';
import { checkForAppUpdate, CURRENT_APP_VERSION, UpdateCheckResult } from '../services/updateChecker';
import { JAPAN_REGIONS } from '../data/japanMapData';
import { isDevModeEnabled, setDevModeEnabled, isDevUnlockAllEnabled, setDevUnlockAllEnabled } from '../utils/devMode';
import {
  JAPANESE_THEMES,
  AppThemeDef,
  AppThemeId,
  getUnlockedThemes,
  saveUnlockedTheme,
  getActiveTheme,
  applyAppTheme
} from '../utils/appThemes';

interface ProfilePageProps {
  profile: UserProfile;
  units: Unit[];
  nextHeartMinutes?: number | null;
  onRefillHearts: () => void;
  onResetProgress: () => void;
  onToggleRomaji: () => void;
  onToggleDarkMode: () => void;
  onClaimQuestReward?: (xp: number, gems: number) => void;
  onChangeVoice?: (voiceId: string) => void;
  onNavigateTab?: (tab: NavTab) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  units,
  nextHeartMinutes,
  onRefillHearts,
  onResetProgress,
  onToggleRomaji,
  onToggleDarkMode,
  onClaimQuestReward,
  onChangeVoice,
  onNavigateTab
}) => {
  const todayKey = getLocalDateKey();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [claimedQuests, setClaimedQuests] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(`genki_quests_${todayKey}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Keep claimedQuests in sync whenever todayKey changes (e.g. crossing midnight)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`genki_quests_${todayKey}`);
      setClaimedQuests(raw ? JSON.parse(raw) : {});
    } catch {
      setClaimedQuests({});
    }
  }, [todayKey]);

  // Load today's activity stats (resets to 0 every day)
  const dailyStats = getDailyQuestStats(todayKey);

  // Calculate completed lessons
  let completedCount = 0;
  let totalLessons = 0;

  units.forEach(u => {
    u.nodes.forEach(n => {
      totalLessons++;
      if (n.stars > 0) completedCount++;
    });
  });

  // If progress was reset (0 completed and 0 XP), ensure daily quests are also cleared
  useEffect(() => {
    if (completedCount === 0 && profile.xp === 0 && Object.keys(claimedQuests).length > 0) {
      setClaimedQuests({});
      try {
        localStorage.removeItem(`genki_quests_${todayKey}`);
      } catch {
        // ignore
      }
    }
  }, [completedCount, profile.xp, claimedQuests, todayKey]);

  const [updateStatus, setUpdateStatus] = useState<UpdateCheckResult | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    const res = await checkForAppUpdate();
    setUpdateStatus(res);
    setCheckingUpdate(false);
  };

  useEffect(() => {
    handleCheckUpdate();
  }, []);

  const kanaCompletedCount = units[0]?.nodes.filter(n => n.stars > 0).length || 0;
  const genki1Count = units
    .filter(u => u.id >= 1 && u.id <= 12)
    .reduce((acc, u) => acc + u.nodes.filter(n => n.stars > 0).length, 0);
  const genki2Count = units
    .filter(u => u.id >= 13)
    .reduce((acc, u) => acc + u.nodes.filter(n => n.stars > 0).length, 0);
  const wbCompletedCount = units.reduce(
    (acc, u) => acc + u.nodes.filter(n => n.stars > 0 && n.id.includes('-wb')).length,
    0
  );
  const towerProgress = loadJlptTowerProgress();
  const maxJlptFloorConquered = Object.keys(towerProgress.conqueredFloors).reduce(
    (max, k) => Math.max(max, Number(k)),
    0
  );

  const dailyQuests = [
    {
      id: 'q-lesson',
      title: 'Avance del Día',
      desc: 'Domina al menos 1 lección en el Roadmap hoy',
      current: Math.min(dailyStats.lessonsCompleted, 1),
      target: 1,
      xpReward: 25,
      gemReward: 2
    },
    {
      id: 'q-xp',
      title: 'Cazador de Experiencia',
      desc: 'Acumula 40 puntos de EXP estudiando hoy',
      current: Math.min(dailyStats.xpEarned, 40),
      target: 40,
      xpReward: 30,
      gemReward: 3
    },
    {
      id: 'q-streak',
      title: 'Constancia Samurai',
      desc: 'Completa 1 lección hoy manteniendo al menos 3 corazones',
      current: dailyStats.maintainedHearts ? 1 : 0,
      target: 1,
      xpReward: 20,
      gemReward: 2
    },
    {
      id: 'q-minigame',
      title: 'Jugador del Dojo',
      desc: 'Completa 1 partida en Minijuegos hoy',
      current: Math.min(dailyStats.gamesPlayed || 0, 1),
      target: 1,
      xpReward: 25,
      gemReward: 10
    },
    {
      id: 'q-story',
      title: 'Lector de Cuentos',
      desc: 'Lee y aprueba 1 cuento graduado hoy',
      current: Math.min(dailyStats.storiesRead || 0, 1),
      target: 1,
      xpReward: 30,
      gemReward: 15
    }
  ];

  // Gem Shop & Weekly Stats
  const [streakFreezes, setStreakFreezes] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('nihongo_streak_freeze_count') || '0');
    } catch {
      return 0;
    }
  });
  const [goldenFrameUnlocked, setGoldenFrameUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nihongo_golden_frame_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [shopNotice, setShopNotice] = useState<string | null>(null);
  const [unlockedThemes, setUnlockedThemes] = useState<AppThemeId[]>(() => getUnlockedThemes());
  const [activeTheme, setActiveTheme] = useState<AppThemeId>(() => getActiveTheme());

  const handleSelectOrBuyTheme = (theme: AppThemeDef) => {
    const isUnlocked = unlockedThemes.includes(theme.id);
    if (isUnlocked) {
      sound.playTap();
      applyAppTheme(theme.id);
      setActiveTheme(theme.id);
      setShopNotice(`${theme.emoji} Tema «${theme.name}» equipado.`);
      return;
    }
    if (profile.gems < theme.price) return;
    sound.playLessonComplete();
    onClaimQuestReward?.(0, -theme.price);
    const nextUnlocked = saveUnlockedTheme(theme.id);
    setUnlockedThemes(nextUnlocked);
    applyAppTheme(theme.id);
    setActiveTheme(theme.id);
    setShopNotice(`${theme.emoji} ¡Tema «${theme.name}» desbloqueado y equipado!`);
  };

  const weeklyStats = getWeeklyDailyStats();
  const maxWeeklyXp = Math.max(40, ...weeklyStats.map(d => d.xpEarned));
  const storiesReadCount = (() => {
    try {
      const raw = localStorage.getItem('nihongo_stories_read_v1');
      return raw ? (JSON.parse(raw) as string[]).length : 0;
    } catch {
      return 0;
    }
  })();
  const unitExamsPassedCount = (() => {
    try {
      const raw = localStorage.getItem('nihongo_unit_exams_v1');
      return raw ? Object.values(JSON.parse(raw) as Record<string, boolean>).filter(Boolean).length : 0;
    } catch {
      return 0;
    }
  })();
  const japanStampsCount = (() => {
    try {
      const raw = localStorage.getItem('nihongo_japan_stamps_v1');
      return raw ? (JSON.parse(raw) as string[]).length : 0;
    } catch {
      return 0;
    }
  })();

  const handleBuyStreakFreeze = () => {
    if (profile.gems < 150) return;
    sound.playLessonComplete();
    const next = streakFreezes + 1;
    setStreakFreezes(next);
    try {
      localStorage.setItem('nihongo_streak_freeze_count', String(next));
    } catch {}
    onClaimQuestReward?.(0, -150);
    setShopNotice(`🛡️ ¡Protector de Racha adquirido! Tienes ${next}.`);
  };

  const handleBuyGoldenFrame = () => {
    if (goldenFrameUnlocked || profile.gems < 200) return;
    sound.playLessonComplete();
    setGoldenFrameUnlocked(true);
    try {
      localStorage.setItem('nihongo_golden_frame_unlocked', '1');
    } catch {}
    onClaimQuestReward?.(0, -200);
    setShopNotice('👑 ¡Marco Dorado de Avatar desbloqueado!');
  };

  const achievements = [
    {
      id: 'ach-first',
      icon: '🌱',
      title: 'Primer Paso en Japón',
      desc: 'Completa tu primera lección del curso',
      unlocked: completedCount >= 1
    },
    {
      id: 'ach-kana',
      icon: '🔤',
      title: 'Maestro de Kanas',
      desc: 'Domina al menos 5 nodos de Hiragana y Katakana',
      unlocked: kanaCompletedCount >= 5
    },
    {
      id: 'ach-15',
      icon: '🍵',
      title: 'Estudiante Dedicado',
      desc: 'Domina 15 lecciones en el Roadmap',
      unlocked: completedCount >= 15
    },
    {
      id: 'ach-streak7',
      icon: '🔥',
      title: 'Racha de Fuego',
      desc: 'Mantén una racha de 7 días consecutivos',
      unlocked: profile.streakDays >= 7
    },
    {
      id: 'ach-xp500',
      icon: '⚡',
      title: 'Cazador de EXP',
      desc: 'Alcanza 500 puntos de experiencia',
      unlocked: profile.xp >= 500
    },
    {
      id: 'ach-gems200',
      icon: '💎',
      title: 'Tesoro de Kioto',
      desc: 'Reúne 200 gemas en tu bolsa',
      unlocked: profile.gems >= 200
    },
    {
      id: 'ach-wb15',
      icon: '📝',
      title: 'Maestro del Workbook',
      desc: 'Completa 15 ejercicios del Workbook',
      unlocked: wbCompletedCount >= 15
    },
    {
      id: 'ach-genki1',
      icon: '📘',
      title: 'Graduado Genki I (N5)',
      desc: 'Domina 30 lecciones de Genki I (L1–L12)',
      unlocked: genki1Count >= 30
    },
    {
      id: 'ach-genki2',
      icon: '📗',
      title: 'Viajero Genki II (N4)',
      desc: 'Domina 20 lecciones de Genki II (L13–L23)',
      unlocked: genki2Count >= 20
    },
    {
      id: 'ach-jlpt-n5',
      icon: '🏯',
      title: 'Conquistador JLPT N5',
      desc: 'Supera el Piso 3 de la Torre JLPT',
      unlocked: maxJlptFloorConquered >= 3
    },
    {
      id: 'ach-jlpt-n4',
      icon: '⚔️',
      title: 'Guerrero JLPT N4',
      desc: 'Supera el Piso 5 de la Torre JLPT',
      unlocked: maxJlptFloorConquered >= 5
    },
    {
      id: 'ach-samurai',
      icon: '👑',
      title: 'Leyenda NihonGo!',
      desc: 'Supera 80 lecciones y 2,000 EXP totales',
      unlocked: completedCount >= 80 && profile.xp >= 2000
    }
  ];

  const handleClaimQuest = (questId: string, xpReward: number, gemReward: number) => {
    if (claimedQuests[questId]) return;
    sound.playLessonComplete();
    const updated = { ...claimedQuests, [questId]: true };
    setClaimedQuests(updated);
    try {
      localStorage.setItem(`genki_quests_${todayKey}`, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    if (onClaimQuestReward) {
      onClaimQuestReward(xpReward, gemReward);
    }
  };

  // Google Drive & Backup System
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => backupService.getLastBackupDate());
  const [backupStatusMessage, setBackupStatusMessage] = useState<string | null>(null);
  const [backupErrorMessage, setBackupErrorMessage] = useState<string | null>(null);
  const [pendingRestorePayload, setPendingRestorePayload] = useState<Partial<NihonGoBackupPayload> | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Developer Mode (5 taps on version)
  const [devMode, setDevMode] = useState<boolean>(() => isDevModeEnabled());
  const [devUnlockAll, setDevUnlockAll] = useState<boolean>(() => isDevUnlockAllEnabled());
  const [versionTapCount, setVersionTapCount] = useState<number>(0);
  const [devFeedback, setDevFeedback] = useState<string | null>(null);

  const handleVersionTap = () => {
    if (devMode) return;
    const next = versionTapCount + 1;
    if (next >= 5) {
      sound.playLessonComplete();
      setDevModeEnabled(true);
      setDevMode(true);
      setDevUnlockAll(true);
      setVersionTapCount(0);
      setDevFeedback('🛠️ Modo Desarrollador activado');
    } else {
      sound.playTap();
      setVersionTapCount(next);
    }
  };

  const handleExportToDrive = async () => {
    sound.playTap();
    setIsExporting(true);
    setBackupStatusMessage(null);
    setBackupErrorMessage(null);
    try {
      const res = await backupService.exportToDriveOrShare();
      setLastBackupAt(backupService.getLastBackupDate());
      if (res.shared) {
        setBackupStatusMessage('☁️ Menú abierto. Selecciona "Guardar en Drive" para respaldar en tu cuenta de Google.');
      } else {
        setBackupStatusMessage(`📥 Respaldo descargado como "${res.fileName}".`);
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        try {
          const payload = await backupService.exportBackupData();
          const fileName = `nihongo-respaldo-${getLocalDateKey()}.json`;
          const dl = await backupService.downloadBackupFile(JSON.stringify(payload, null, 2), fileName);
          setLastBackupAt(backupService.getLastBackupDate());
          setBackupStatusMessage(
            dl.savedPath
              ? `📥 Respaldo guardado en ${dl.savedPath}.`
              : `📥 Respaldo descargado (${fileName}). Puedes subirlo a tu Google Drive.`
          );
        } catch {
          setBackupErrorMessage('No se pudo generar la copia de seguridad.');
        }
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleDirectDownload = async () => {
    sound.playTap();
    setBackupStatusMessage(null);
    setBackupErrorMessage(null);
    try {
      const payload = await backupService.exportBackupData();
      const fileName = `nihongo-respaldo-${getLocalDateKey()}.json`;
      const dl = await backupService.downloadBackupFile(JSON.stringify(payload, null, 2), fileName);
      setLastBackupAt(backupService.getLastBackupDate());
      setBackupStatusMessage(
        dl.savedPath
          ? `📥 Archivo guardado en ${dl.savedPath}.`
          : `📥 Archivo "${fileName}" guardado correctamente.`
      );
    } catch {
      setBackupErrorMessage('Error al descargar el archivo de respaldo.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupStatusMessage(null);
    setBackupErrorMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<NihonGoBackupPayload>;
      if (!parsed || typeof parsed !== 'object' || (!parsed.appName && !parsed.profile && !parsed.lessonProgress)) {
        setBackupErrorMessage('El archivo no parece ser un respaldo válido de NihonGo!.');
        return;
      }
      setPendingRestorePayload(parsed);
    } catch {
      setBackupErrorMessage('No se pudo leer el archivo JSON. Verifica que sea un respaldo válido.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestorePayload) return;
    try {
      sound.playLessonComplete();
      await backupService.importBackupData(pendingRestorePayload);
      setPendingRestorePayload(null);
      setBackupStatusMessage('✅ ¡Progreso restaurado con éxito! Recargando aplicación...');
      setTimeout(() => {
        window.location.reload();
      }, 700);
    } catch (err: any) {
      setBackupErrorMessage(err?.message || 'Error al restaurar los datos.');
      setPendingRestorePayload(null);
    }
  };

  // Daily Habit Notification State
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => notificationService.isEnabled());
  const [reminderTime, setReminderTime] = useState<string>(() => notificationService.getReminderTime());

  const handleToggleNotifications = async () => {
    sound.playTap();
    if (notificationsEnabled) {
      await notificationService.cancelDailyReminder();
      setNotificationsEnabled(false);
    } else {
      const scheduled = await notificationService.scheduleDailyReminder(reminderTime);
      if (scheduled) {
        setNotificationsEnabled(true);
      }
    }
  };

  const handleTimeChange = async (newTime: string) => {
    setReminderTime(newTime);
    if (notificationsEnabled) {
      await notificationService.scheduleDailyReminder(newTime);
    }
  };

  const handleSendTestNotification = async () => {
    sound.playTap();
    await notificationService.sendTestNotification();
  };

  return (
    <div className="max-w-md mx-auto w-full px-4 pt-4 pb-24 animate-fade-in">
      {/* Profile Header */}
      <div className="flex items-center gap-4 bg-white dark:bg-[#18272e] p-5 rounded-3xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-4 transition-colors">
        <img
          src="./app-icon.png"
          alt="NihonGo! Mascot"
          className={`w-16 h-16 rounded-2xl shadow-duo-btn-sm flex-shrink-0 object-cover ${
            goldenFrameUnlocked
              ? 'border-4 border-amber-400 ring-2 ring-amber-300/60'
              : 'border-2 border-duo-blue/40'
          }`}
        />
        <div>
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100">{profile.username}</h2>
          <p className="text-xs font-bold text-gray-400 dark:text-gray-400">NihonGo! (日本語) • Genki 3.ª Ed.</p>
          <div className="flex items-center gap-1 mt-1 text-xs font-black text-duo-green">
            <CheckCircle2 className="w-4 h-4" />
            <span>{completedCount} de {totalLessons} lecciones dominadas</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">Estadísticas</h3>
      <div className="grid grid-cols-2 gap-3 mb-5">
        {(() => {
          const isStreakActiveToday = profile.streakDays > 0 && profile.lastActiveDate === todayKey;
          return (
            <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none flex items-center gap-3 transition-colors">
              <Flame
                className={`w-8 h-8 flex-shrink-0 ${
                  isStreakActiveToday
                    ? 'fill-duo-orange text-duo-orange'
                    : 'fill-gray-300 dark:fill-gray-600 text-gray-400 dark:text-gray-500'
                }`}
              />
              <div>
                <div className="text-xl font-black text-gray-800 dark:text-gray-100">{profile.streakDays}</div>
                <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">
                  {profile.streakDays > 0 && !isStreakActiveToday ? '¡Enciéndela hoy!' : 'Días de racha'}
                </div>
              </div>
            </div>
          );
        })()}

        <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none flex items-center gap-3 transition-colors">
          <Zap className="w-8 h-8 fill-duo-yellow text-duo-yellow-dark flex-shrink-0" />
          <div>
            <div className="text-xl font-black text-gray-800 dark:text-gray-100">{profile.xp}</div>
            <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">Total EXP</div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none flex items-center gap-3 transition-colors">
          <Heart className="w-8 h-8 fill-duo-red text-duo-red flex-shrink-0" />
          <div>
            <div className="text-xl font-black text-gray-800 dark:text-gray-100">{profile.hearts} / {profile.maxHearts}</div>
            <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">
              {profile.hearts < profile.maxHearts && nextHeartMinutes
                ? `+1 ❤️ en ${nextHeartMinutes >= 60 ? '1 h' : `${nextHeartMinutes} min`}`
                : 'Corazones'}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none flex items-center gap-3 transition-colors">
          <Gem className="w-8 h-8 fill-duo-blue text-duo-blue flex-shrink-0" />
          <div>
            <div className="text-xl font-black text-gray-800 dark:text-gray-100">{profile.gems}</div>
            <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">Gemas</div>
          </div>
        </div>
      </div>

      {/* Heart Refill Banner */}
      {profile.hearts < profile.maxHearts && (
        <div className="bg-duo-red-light/60 dark:bg-duo-red-dark/20 border-2 border-duo-red p-4 rounded-2xl mb-5 flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-black text-duo-red-dark dark:text-red-300 uppercase">
              {nextHeartMinutes ? (() => {
                const missing = Math.max(1, profile.maxHearts - profile.hearts);
                const totalMins = (missing - 1) * 60 + nextHeartMinutes;
                const totalHours = Math.ceil(totalMins / 60);
                const nextStr = nextHeartMinutes >= 60 ? '1 h' : `${nextHeartMinutes} min`;
                const totalStr = totalHours === 1 ? '1 hora' : `${totalHours} horas`;
                return missing > 1
                  ? `Regeneración (+1 ❤️ en ${nextStr} • Lleno en ${totalStr})`
                  : `Regeneración activa (+1 ❤️ en ${nextStr})`;
              })() : '¿Recuperar vidas al instante?'}
            </h4>
            <p className="text-xs font-bold text-gray-600 dark:text-gray-300">
              Se regenera 1 corazón cada hora o recarga todos ahora
            </p>
          </div>
          <button
            onClick={() => {
              sound.playTap();
              onRefillHearts();
            }}
            disabled={profile.gems < 100}
            className="py-2 px-3 bg-duo-red text-white text-xs font-black rounded-xl shadow-duo-btn-sm active:translate-y-0.5 hover:bg-duo-red-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer"
          >
            <Gem className="w-3.5 h-3.5 fill-white" />
            <span>100 Gemas</span>
          </button>
        </div>
      )}

      {/* Daily Quests (Misiones Diarias) */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <Target className="w-4 h-4 text-duo-orange" />
        <span>Misiones Diarias</span>
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 flex flex-col gap-3 transition-colors">
        {dailyQuests.map(q => {
          const isCompleted = q.current >= q.target;
          const isClaimed = isCompleted && !!claimedQuests[q.id];
          const pct = Math.min(100, Math.round((q.current / q.target) * 100));

          return (
            <div
              key={q.id}
              className="p-3 rounded-2xl bg-gray-50 dark:bg-[#131f24] border border-gray-200 dark:border-[#283842] flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black text-gray-800 dark:text-gray-100">{q.title}</h4>
                  <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">{q.desc}</p>
                </div>

                {isClaimed ? (
                  <span className="px-2.5 py-1 rounded-xl bg-duo-green/15 text-duo-green font-black text-[10px] flex items-center gap-1 flex-shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reclamada
                  </span>
                ) : isCompleted ? (
                  <button
                    onClick={() => handleClaimQuest(q.id, q.xpReward, q.gemReward)}
                    className="px-2.5 py-1 rounded-xl bg-duo-yellow hover:bg-duo-yellow-dark text-gray-900 font-black text-[10px] flex items-center gap-1 shadow-xs cursor-pointer animate-bounce flex-shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5" /> +{q.xpReward} XP / +{q.gemReward} 💎
                  </button>
                ) : (
                  <span className="px-2 py-0.5 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-500 text-[10px] font-bold flex-shrink-0">
                    +{q.xpReward} XP
                  </span>
                )}
              </div>

              <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-duo-orange rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Estadísticas Semanales */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <BarChart3 className="w-4 h-4 text-duo-blue" />
        <span>Actividad (Últimos 7 días)</span>
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 space-y-4">
        <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
          {weeklyStats.map(day => {
            const hPct = Math.max(8, Math.round((day.xpEarned / maxWeeklyXp) * 100));
            return (
              <div key={day.dateKey} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[9px] font-black text-gray-400">
                  {day.xpEarned > 0 ? day.xpEarned : ''}
                </span>
                <div className="w-full bg-gray-100 dark:bg-[#131f24] rounded-t-lg h-14 flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      day.xpEarned > 0 ? 'bg-duo-green' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-black text-gray-600 dark:text-gray-300">{day.label}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 dark:border-[#253740] text-center">
          <div className="p-2 rounded-xl bg-gray-50 dark:bg-[#131f24]">
            <div className="text-sm font-black text-duo-purple">{storiesReadCount}/12</div>
            <div className="text-[10px] font-bold text-gray-400">Cuentos</div>
          </div>
          <div className="p-2 rounded-xl bg-gray-50 dark:bg-[#131f24]">
            <div className="text-sm font-black text-amber-500">{unitExamsPassedCount}</div>
            <div className="text-[10px] font-bold text-gray-400">Exámenes</div>
          </div>
          <div className="p-2 rounded-xl bg-gray-50 dark:bg-[#131f24]">
            <div className="text-sm font-black text-rose-500">{japanStampsCount}/8</div>
            <div className="text-[10px] font-bold text-gray-400">Sellos Mapa</div>
          </div>
        </div>
      </div>

      {/* Tienda de Gemas */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <ShoppingBag className="w-4 h-4 text-duo-blue" />
        <span>Tienda de Gemas</span>
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 space-y-2.5">
        <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#131f24] border border-gray-200 dark:border-[#283842] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-sky-500" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-gray-800 dark:text-gray-100">
                Protector de Racha {streakFreezes > 0 && `(${streakFreezes})`}
              </div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                Protege tu racha si olvidas practicar 1 día
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={profile.gems < 150}
            onClick={handleBuyStreakFreeze}
            className="px-3 py-2 rounded-xl bg-duo-blue text-white font-black text-xs shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
          >
            <Gem className="w-3.5 h-3.5 fill-white" /> 150
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#131f24] border border-gray-200 dark:border-[#283842] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0 text-lg">
              👑
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-gray-800 dark:text-gray-100">
                Marco Dorado de Avatar
              </div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                Borde dorado exclusivo en tu perfil
              </p>
            </div>
          </div>
          {goldenFrameUnlocked ? (
            <span className="px-2.5 py-1 rounded-xl bg-duo-green/15 text-duo-green font-black text-[10px] shrink-0">
              ✓ Activo
            </span>
          ) : (
            <button
              type="button"
              disabled={profile.gems < 200}
              onClick={handleBuyGoldenFrame}
              className="px-3 py-2 rounded-xl bg-amber-500 text-white font-black text-xs shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
            >
              <Gem className="w-3.5 h-3.5 fill-white" /> 200
            </button>
          )}
        </div>

        {shopNotice && (
          <p className="text-xs font-black text-duo-green text-center pt-1">{shopNotice}</p>
        )}

        {/* Temas de Cultura Japonesa */}
        <div className="pt-2 border-t border-duo-gray-200 dark:border-[#283842] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-duo-purple" />
              Temas Japoneses (和風テーマ)
            </span>
            <span className="text-[10px] font-bold text-gray-400">
              {unlockedThemes.length}/{JAPANESE_THEMES.length}
            </span>
          </div>

          <div className="space-y-2">
            {JAPANESE_THEMES.map(theme => {
              const isUnlocked = unlockedThemes.includes(theme.id);
              const isEquipped = activeTheme === theme.id;
              return (
                <div
                  key={theme.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                    isEquipped
                      ? 'bg-duo-green/10 border-duo-green/50'
                      : 'bg-gray-50 dark:bg-[#131f24] border-gray-200 dark:border-[#283842]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#18272e] border border-gray-200 dark:border-[#283842] flex items-center justify-center shrink-0 text-lg">
                      {theme.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-gray-800 dark:text-gray-100">
                          {theme.name}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400">
                          ({theme.japaneseName})
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                        {theme.description}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        {theme.swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {isEquipped ? (
                    <span className="px-2.5 py-1 rounded-xl bg-duo-green/15 text-duo-green font-black text-[10px] shrink-0">
                      ✓ Equipado
                    </span>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => handleSelectOrBuyTheme(theme)}
                      className="px-3 py-2 rounded-xl bg-duo-blue text-white font-black text-xs shrink-0 cursor-pointer"
                    >
                      Equipar
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {devMode && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playTap();
                            applyAppTheme(theme.id);
                            setActiveTheme(theme.id);
                            setShopNotice(`🧪 Probando tema «${theme.name}» (Modo Dev).`);
                          }}
                          className="px-2.5 py-2 rounded-xl bg-amber-500 text-white font-black text-[11px] cursor-pointer"
                        >
                          Probar
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={profile.gems < theme.price}
                        onClick={() => handleSelectOrBuyTheme(theme)}
                        className="px-3 py-2 rounded-xl bg-duo-purple text-white font-black text-xs disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                      >
                        <Gem className="w-3.5 h-3.5 fill-white" /> {theme.price}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Torre de Niveles JLPT Shortcut */}
      {onNavigateTab && (() => {
        const towerProg = loadJlptTowerProgress();
        const jlptRank = getHighestJlptRank(towerProg);
        const conqueredCount = Object.keys(towerProg.conqueredFloors).length;
        return (
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border-2 border-amber-300 dark:border-amber-700/80 p-4 rounded-2xl mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black flex-shrink-0 shadow-sm">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  <span>Torre de Niveles JLPT</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px]">
                    {jlptRank}
                  </span>
                </h4>
                <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {conqueredCount}/6 pisos conquistados • Mide tu nivel N5–N3.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                sound.playTap();
                onNavigateTab('jlpt');
              }}
              className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer"
            >
              <span>Entrar</span>
            </button>
          </div>
        );
      })()}

      {/* Banco de Dominio y SRS Shortcut */}
      {onNavigateTab && (
        <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-2 border-indigo-300 dark:border-indigo-800 p-4 rounded-2xl mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black flex-shrink-0 shadow-sm">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-gray-800 dark:text-gray-100">
                Banco de Dominio y SRS
              </h4>
              <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                Revisa tus palabras dominadas y refuerza las más débiles.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playTap();
              onNavigateTab('mastery');
            }}
            className="py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer"
          >
            <span>Ver Dominio</span>
          </button>
        </div>
      )}

      {/* Achievements Gallery (Medallas y Logros) */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-duo-yellow-dark" />
          <span>Medallas y Logros</span>
        </span>
        <span className="text-xs font-bold text-duo-blue">
          {achievements.filter(a => a.unlocked).length} / {achievements.length}
        </span>
      </h3>
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        {achievements.map(ach => (
          <div
            key={ach.id}
            className={`p-3 rounded-2xl border-2 flex items-center gap-2.5 transition-all ${
              ach.unlocked
                ? 'bg-white dark:bg-[#18272e] border-duo-yellow shadow-sm'
                : 'bg-gray-100/70 dark:bg-[#18272e]/40 border-gray-200 dark:border-[#283842] opacity-55 grayscale'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-duo-yellow/20 border border-duo-yellow/40 flex items-center justify-center text-xl flex-shrink-0">
              {ach.icon}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-gray-800 dark:text-gray-100 leading-tight truncate">
                {ach.title}
              </div>
              <div className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 leading-tight mt-0.5">
                {ach.desc}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preferences & Visualization Controls (Dark Mode & Romaji Toggle) */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-duo-green" />
        <span>Preferencias de Aprendizaje</span>
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 flex flex-col gap-4 transition-colors">
        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border-2 transition-colors ${
              profile.darkMode
                ? 'bg-duo-purple/20 border-duo-purple text-duo-purple'
                : 'bg-duo-yellow/20 border-duo-yellow text-duo-yellow-dark'
            }`}>
              {profile.darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-sm font-black text-gray-800 dark:text-gray-100">Modo Oscuro</div>
              <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">
                {profile.darkMode ? 'Activado (Paleta nocturna Genki)' : 'Desactivado (Tema claro)'}
              </div>
            </div>
          </div>

          <button
            onClick={onToggleDarkMode}
            type="button"
            role="switch"
            aria-checked={profile.darkMode}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              profile.darkMode ? 'bg-duo-green justify-end' : 'bg-duo-gray-300 dark:bg-gray-700 justify-start'
            }`}
          >
            <div className="bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center">
              {profile.darkMode ? (
                <Moon className="w-3.5 h-3.5 text-duo-green" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>
        </div>

        <div className="border-t border-duo-gray-200 dark:border-[#283842]" />

        {/* Romaji Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border-2 transition-colors ${
              profile.showRomaji
                ? 'bg-duo-blue-light dark:bg-duo-blue/20 border-duo-blue text-duo-blue-dark dark:text-duo-blue'
                : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-400'
            }`}>
              <Type className="w-5 h-5 stroke-[2.5px]" />
            </div>
            <div>
              <div className="text-sm font-black text-gray-800 dark:text-gray-100">Mostrar Romaji</div>
              <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">
                {profile.showRomaji ? 'Visible en flashcards, kanas y teoría' : 'Oculto (Práctica de lectura pura)'}
              </div>
            </div>
          </div>

          <button
            onClick={onToggleRomaji}
            type="button"
            role="switch"
            aria-checked={profile.showRomaji}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              profile.showRomaji ? 'bg-duo-blue justify-end' : 'bg-duo-gray-300 dark:bg-gray-700 justify-start'
            }`}
          >
            <div className="bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center">
              <span className={`text-[10px] font-black ${profile.showRomaji ? 'text-duo-blue' : 'text-gray-400'}`}>
                Aa
              </span>
            </div>
          </button>
        </div>

        <div className="border-t border-duo-gray-200 dark:border-[#283842]" />

        {/* Daily Study Reminder Notification */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border-2 transition-colors ${
                notificationsEnabled
                  ? 'bg-amber-500/20 border-amber-500 text-amber-500'
                  : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-400'
              }`}>
                <Bell className="w-5 h-5 stroke-[2.5px]" />
              </div>
              <div>
                <div className="text-sm font-black text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  <span>Recordatorio Diario</span>
                  {notificationsEnabled && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 font-black">
                      {reminderTime}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-bold text-gray-400 dark:text-gray-400">
                  {notificationsEnabled
                    ? `Aviso cada día a las ${reminderTime} para cuidar tu racha`
                    : 'Desactivado (Activa para no olvidar tu estudio)'}
                </div>
              </div>
            </div>

            <button
              onClick={handleToggleNotifications}
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                notificationsEnabled ? 'bg-amber-500 justify-end' : 'bg-duo-gray-300 dark:bg-gray-700 justify-start'
              }`}
            >
              <div className="bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center">
                <Bell className={`w-3.5 h-3.5 ${notificationsEnabled ? 'text-amber-500' : 'text-gray-400'}`} />
              </div>
            </button>
          </div>

          {/* Time Picker & Test Notification Button */}
          {notificationsEnabled && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Hora:</span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-white dark:bg-[#18272e] border border-amber-300 dark:border-amber-700 font-bold text-xs text-gray-800 dark:text-gray-100 cursor-pointer"
                />
              </div>

              <button
                onClick={handleSendTestNotification}
                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-black shadow-2xs active:translate-y-0.5 transition-all cursor-pointer"
              >
                Probar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Audio Engine & Character Voice Selector */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
        Voz por Defecto y Personajes
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 transition-colors">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-duo-green" />
            <span className="text-xs font-black text-gray-800 dark:text-gray-100">
              Elige tu Personaje de Voz por Defecto
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-duo-green-light dark:bg-duo-green/20 text-duo-green-dark dark:text-green-300">
            {sound.getAvailableJapaneseVoices().length > 0 ? 'Voz Local + Tono' : 'Audio Web + Tono'}
          </span>
        </div>
        <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-3">
          En los diálogos cada personaje usa su propia voz. Aquí puedes elegir qué personaje te hablará por defecto en el resto de la app (Flashcards, Kanas, Vocabulario y Ejercicios):
        </p>

        {/* Character Voices Grid */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {CHARACTER_VOICES.map(charVoice => {
            const isSelected = (profile.preferredVoiceId || 'mary') === charVoice.id;
            return (
              <button
                key={charVoice.id}
                type="button"
                onClick={() => {
                  sound.playTap();
                  onChangeVoice?.(charVoice.id);
                }}
                className={`p-2.5 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-duo-green-light/35 dark:bg-duo-green/20 border-duo-green shadow-xs'
                    : 'bg-gray-50 dark:bg-[#131f24] border-gray-200 dark:border-[#283842] hover:border-duo-blue'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#18272e] border border-gray-200 dark:border-[#283842] flex items-center justify-center text-xl flex-shrink-0 shadow-2xs">
                  {charVoice.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-gray-800 dark:text-gray-100 truncate">
                      {charVoice.name}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-duo-green flex-shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-duo-blue truncate">
                    {charVoice.japaneseName}
                  </div>
                  <div className="text-[9px] font-semibold text-gray-400 dark:text-gray-400 leading-tight truncate mt-0.5">
                    {charVoice.role}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              sound.playTap();
              const activeChar = sound.getCharacterProfile(profile.preferredVoiceId || 'mary');
              sound.speakJapanese(activeChar.samplePhrase, 0.9, activeChar.id);
            }}
            className="py-2.5 px-3 bg-duo-blue-light dark:bg-duo-blue/20 border-2 border-duo-blue text-duo-blue-dark dark:text-blue-300 font-black text-xs rounded-xl shadow-duo-btn-sm active:translate-y-0.5 hover:bg-duo-blue hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Probar Voz Actual</span>
          </button>
          <button
            onClick={() => {
              sound.playTap();
              sound.speakJapanese('ありがとうございます', 0.9, profile.preferredVoiceId || 'mary');
            }}
            className="py-2.5 px-3 bg-duo-green-light dark:bg-duo-green/20 border-2 border-duo-green text-duo-green-dark dark:text-green-300 font-black text-xs rounded-xl shadow-duo-btn-sm active:translate-y-0.5 hover:bg-duo-green hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Oír: ありがとう</span>
          </button>
        </div>
      </div>

      {/* Audio Download Manager (Offline voices stored in device storage) */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">Voces Offline</h3>
      <AudioDownloadManager units={units} />

      {/* Google Drive & Backup Section */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <Cloud className="w-4 h-4 text-emerald-500" />
        <span>Copia de Seguridad y Google Drive</span>
      </h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 transition-colors">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 flex-shrink-0">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-gray-800 dark:text-gray-100">
              Respaldo en Google Drive / Nube
            </span>
            <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              Compatible con Google Drive, Descargas y archivos locales
            </p>
          </div>
        </div>

        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 leading-relaxed">
          Guarda todo tu avance (perfil, gemas, corazones, estrellas del roadmap, lecciones del libro y del workbook, y niveles SRS) en tu cuenta de Google Drive para no perder tu progreso.
        </p>

        {lastBackupAt && (
          <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300/60 dark:border-emerald-800/60 rounded-xl p-2.5 mb-3 text-center flex items-center justify-center gap-1.5">
            <span>🕒 Último respaldo:</span>
            <span>
              {new Date(lastBackupAt).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })} ({new Date(lastBackupAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
            </span>
          </div>
        )}

        {backupStatusMessage && (
          <div className="text-[11px] font-bold text-duo-blue-dark dark:text-blue-200 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl p-2.5 mb-3 text-center">
            {backupStatusMessage}
          </div>
        )}

        {backupErrorMessage && (
          <div className="text-[11px] font-bold text-duo-red-dark dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-2.5 mb-3 text-center flex items-center justify-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{backupErrorMessage}</span>
          </div>
        )}

        {/* Primary Action Button: Guardar en Google Drive / Compartir */}
        <button
          onClick={handleExportToDrive}
          disabled={isExporting}
          className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-duo-btn-sm active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer mb-2.5"
        >
          <Share2 className="w-4 h-4" />
          <span>Guardar en Google Drive / Compartir</span>
        </button>

        {/* Secondary Row: Descargar JSON y Restaurar Copia */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleDirectDownload}
            className="py-2.5 px-3 bg-white dark:bg-[#131f24] border-2 border-duo-blue text-duo-blue-dark dark:text-blue-300 hover:bg-duo-blue-light/30 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CloudDownload className="w-4 h-4 text-duo-blue" />
            <span>Descargar .JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="py-2.5 px-3 bg-white dark:bg-[#131f24] border-2 border-duo-purple text-duo-purple dark:text-purple-300 hover:bg-duo-purple/15 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CloudUpload className="w-4 h-4 text-duo-purple" />
            <span>Restaurar Copia</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Confirmation Modal for Restore */}
      {pendingRestorePayload && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#18272e] rounded-3xl p-6 border-2 border-duo-gray-200 dark:border-[#283842] shadow-2xl max-w-sm w-full animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <CloudUpload className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-center text-gray-800 dark:text-gray-100 mb-1">
              ¿Restaurar Copia de Seguridad?
            </h3>
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">
              Esta acción actualizará tu perfil, estrellas, lecciones y niveles SRS con los datos del respaldo seleccionado
              {pendingRestorePayload.exportedAt ? ` (fecha: ${new Date(pendingRestorePayload.exportedAt).toLocaleDateString('es-ES')})` : ''}.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPendingRestorePayload(null)}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 font-black text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmRestore}
                className="flex-1 py-2.5 bg-duo-green hover:bg-duo-green-dark text-white font-black text-xs rounded-xl shadow-duo-btn-sm active:translate-y-0.5 transition-all cursor-pointer"
              >
                Restaurar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* App Version & Update Checker */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">Versión y Actualizaciones</h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 transition-colors">
        <div className="flex items-center justify-between gap-2 mb-2">
          <button
            type="button"
            onClick={handleVersionTap}
            className="flex items-center gap-2 text-left cursor-pointer"
            title="Toca 5 veces para Modo Desarrollador"
          >
            <Sparkles className="w-5 h-5 text-duo-green" />
            <span className="text-xs font-black text-gray-800 dark:text-gray-100">
              NihonGo! v{CURRENT_APP_VERSION}
            </span>
            {devMode && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-500 text-[10px] font-black">
                DEV
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              handleCheckUpdate();
            }}
            disabled={checkingUpdate}
            className="px-2.5 py-1 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-black text-[11px] flex items-center gap-1 transition-all cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
            <span>{checkingUpdate ? 'Buscando...' : 'Buscar'}</span>
          </button>
        </div>

        {updateStatus?.hasUpdate ? (
          <div className="mt-2 p-3 rounded-xl bg-duo-green-light/50 dark:bg-duo-green/15 border border-duo-green/50 flex flex-col gap-2">
            <p className="text-xs font-black text-duo-green-dark dark:text-green-300">
              ¡Nueva versión v{updateStatus.latestVersion} disponible!
            </p>
            <a
              href={updateStatus.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 bg-duo-green hover:bg-duo-green-dark text-white font-black text-xs rounded-xl shadow-duo-btn-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Descargar APK v{updateStatus.latestVersion}</span>
            </a>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-gray-500 dark:text-gray-400">
            <span>
              {checkingUpdate
                ? 'Comprobando en GitHub...'
                : updateStatus?.error
                ? 'No se pudo comprobar en línea en este momento.'
                : `Tienes la versión más reciente (v${updateStatus?.latestVersion || CURRENT_APP_VERSION}).`}
            </span>
            {updateStatus?.checkedAt && !checkingUpdate && (
              <span className="text-[10px] text-gray-400 flex-shrink-0">
                {updateStatus.checkedAt}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Developer Mode Panel (visible when activated via 5 taps on version) */}
      {devMode && (
        <div className="bg-amber-50/80 dark:bg-[#231f14] p-4 rounded-2xl border-2 border-amber-400/60 mb-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Modo Desarrollador
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setDevModeEnabled(false);
                setDevMode(false);
                setDevUnlockAll(false);
                setDevFeedback(null);
              }}
              className="text-[11px] font-black text-red-500 hover:underline cursor-pointer"
            >
              Desactivar
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                const next = !devUnlockAll;
                setDevUnlockAllEnabled(next);
                setDevUnlockAll(next);
                setDevFeedback(next ? '🔓 Todas las lecciones desbloqueadas (Roadmap y Teoría).' : '🔒 Bloqueo normal restaurado.');
              }}
              className={`w-full py-2.5 px-3 rounded-xl font-black text-xs border-2 flex items-center justify-between cursor-pointer ${
                devUnlockAll
                  ? 'bg-duo-green/15 border-duo-green text-duo-green'
                  : 'bg-white dark:bg-[#18272e] border-amber-300 dark:border-amber-700 text-gray-800 dark:text-gray-100'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Unlock className="w-3.5 h-3.5" /> Desbloquear todas las lecciones
              </span>
              <span>{devUnlockAll ? 'ACTIVO' : 'OFF'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playLessonComplete();
                  onClaimQuestReward?.(500, 100);
                  setDevFeedback('⚡ +500 XP y +100 💎 agregados.');
                }}
                className="py-2 px-3 rounded-xl bg-duo-blue text-white font-black text-xs cursor-pointer"
              >
                +500 XP · +100 💎
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  onClaimQuestReward?.(-500, 0);
                  setDevFeedback('➖ -500 XP aplicados.');
                }}
                className="py-2 px-3 rounded-xl bg-amber-600 text-white font-black text-xs cursor-pointer"
              >
                -500 XP
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  onClaimQuestReward?.(0, 300);
                  setDevFeedback('💎 +300 gemas agregadas.');
                }}
                className="py-2 px-3 rounded-xl bg-duo-purple text-white font-black text-xs cursor-pointer"
              >
                +300 💎
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  try {
                    localStorage.setItem(
                      'nihongo_japan_stamps_v1',
                      JSON.stringify(JAPAN_REGIONS.map(r => r.id))
                    );
                    setDevFeedback('🗾 8 sellos del Mapa de Japón desbloqueados.');
                  } catch {}
                }}
                className="py-2 px-3 rounded-xl bg-rose-500 text-white font-black text-xs cursor-pointer"
              >
                🗾 8 sellos
              </button>
            </div>
          </div>

          {devFeedback && (
            <p className="text-[11px] font-bold text-amber-800 dark:text-amber-200">{devFeedback}</p>
          )}
        </div>
      )}

      {/* SQLite Local Persistence Section */}
      <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">Persistencia de Datos</h3>
      <div className="bg-white dark:bg-[#18272e] p-4 rounded-2xl border-2 border-duo-gray-200 dark:border-[#283842] shadow-duo-card dark:shadow-none mb-5 transition-colors">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-duo-blue" />
          <span className="text-xs font-black text-gray-800 dark:text-gray-100">Almacenamiento SQLite Activo</span>
        </div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
          Todo tu progreso en el roadmap, rachas y niveles SRS de las flashcards se guardan localmente en SQLite mediante Capacitor.
        </p>
        <button
          onClick={() => {
            sound.playTap();
            setShowResetConfirm(true);
          }}
          className="w-full py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-duo-red font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reiniciar Progreso Local</span>
        </button>
      </div>

      {/* Genki Info Card */}
      <div className="p-4 bg-duo-blue-light/40 dark:bg-duo-blue/10 border-2 border-duo-blue/40 dark:border-duo-blue/30 rounded-2xl">
        <div className="flex items-center gap-2 mb-1">
          <Award className="w-4 h-4 text-duo-blue" />
          <h4 className="text-xs font-black text-duo-blue-dark dark:text-duo-blue">Currículo Oficial Genki</h4>
        </div>
        <p className="text-[11px] font-bold text-gray-600 dark:text-gray-300 leading-relaxed">
          Diseñado siguiendo la pedagogía de los libros de texto <em>GENKI: An Integrated Course in Elementary Japanese</em> (3.ª Edición) de The Japan Times.
        </p>
      </div>

      <ConfirmModal
        isOpen={showResetConfirm}
        title="Reiniciar progreso local"
        message="¿Estás seguro de que quieres reiniciar todo el progreso de la base de datos? Esta acción no se puede deshacer."
        confirmText="Reiniciar todo"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={() => {
          setShowResetConfirm(false);
          setClaimedQuests({});
          try {
            localStorage.removeItem(`genki_quests_${todayKey}`);
          } catch {
            // ignore
          }
          onResetProgress();
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
};
