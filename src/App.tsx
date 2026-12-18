import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  FileCog,
  FilePlus2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  ActivityBundle,
  AppBackupData,
  ClassificationCode,
  DesignPreset,
  DocumentDraftTemplate,
  DocumentLayoutConfig,
  DocumentRecord,
  DocumentStatus,
  DocumentType,
  DraftExternalDefaults,
  Employee,
  NumberingFormatConfig,
  OpdProfile,
} from './types/naskah';
import { naskahRepo } from './services/storage/repository';
import { createDocumentRecord, createId, resolveDraftNomor } from './utils/documentFactory';
import { DOC_TYPE_LABELS } from './utils/numbering';
import { formatWaktuRealtimeIndonesia, todayIsoDate } from './utils/dateId';
import { DashboardView } from './components/views/DashboardView';
import { ActivitiesView } from './components/views/ActivitiesView';
import { ArchiveView } from './components/views/ArchiveView';
import { EmployeesView } from './components/views/EmployeesView';
import { OpdProfileView } from './components/views/OpdProfileView';
import { ClassificationsView } from './components/views/ClassificationsView';
import { SettingsBackupView } from './components/views/SettingsBackupView';
import { DraftTemplatesView } from './components/views/DraftTemplatesView';
import { DocumentEditorWorkspace } from './components/editor/DocumentEditorWorkspace';

type NavView =
  | 'dashboard'
  | 'activities'
  | 'create'
  | 'templates'
  | 'editor'
  | 'archive'
  | 'employees'
  | 'opd'
  | 'classifications'
  | 'settings';

interface ToastItem {
  id: string;
  message: string;
}

export default function App() {
  const [opdProfiles, setOpdProfiles] = useState<OpdProfile[]>(() =>
    naskahRepo.getOpdProfiles()
  );
  const [activeOpdId, setActiveOpdId] = useState<string>(() =>
    naskahRepo.getActiveOpdId()
  );
  const [employees, setEmployees] = useState<Employee[]>(() =>
    naskahRepo.getEmployees()
  );
  const [classifications, setClassifications] = useState<ClassificationCode[]>(() =>
    naskahRepo.getClassifications()
  );
  const [activities, setActivities] = useState<ActivityBundle[]>(() =>
    naskahRepo.getActivities()
  );
  const [documents, setDocuments] = useState<DocumentRecord[]>(() =>
    naskahRepo.getDocuments()
  );
  const [presets, setPresets] = useState<DesignPreset[]>(() =>
    naskahRepo.getPresets()
  );
  const [numberingConfigs, setNumberingConfigs] = useState<
    Record<DocumentType, NumberingFormatConfig>
  >(() => naskahRepo.getNumberingConfigs());
  const [draftDefaults, setDraftDefaults] = useState<DraftExternalDefaults>(() =>
    naskahRepo.getDraftDefaults()
  );
  const [draftTemplates, setDraftTemplates] = useState<DocumentDraftTemplate[]>(() =>
    naskahRepo.getDraftTemplates()
  );

  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [templateFocusDocType, setTemplateFocusDocType] = useState<DocumentType>('undangan');
  const [selectedCreateTplByType, setSelectedCreateTplByType] = useState<
    Partial<Record<DocumentType, string>>
  >({});
  const [activeDoc, setActiveDoc] = useState<DocumentRecord | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('tatanaskah_sidebar_collapsed_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [hoveredNavTooltip, setHoveredNavTooltip] = useState<{
    label: string;
    top: number;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('tatanaskah_sidebar_collapsed_v1', String(next));
      } catch {
        // ignore storage errors
      }
      if (!next) setHoveredNavTooltip(null);
      return next;
    });
  };

  const activeOpd =
    opdProfiles.find((o) => o.id === activeOpdId) || opdProfiles[0];

  const pushToast = (message: string) => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Global Ctrl+K / Cmd+K Quick Search Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        setCommandQuery('');
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen]);

  const persistOpdProfiles = (next: OpdProfile[]) => {
    setOpdProfiles(next);
    naskahRepo.saveOpdProfiles(next);
  };

  const persistActiveOpdId = (id: string) => {
    setActiveOpdId(id);
    naskahRepo.setActiveOpdId(id);
    const chosen = opdProfiles.find((o) => o.id === id);
    if (chosen) {
      pushToast(`Profil OPD aktif beralih ke ${chosen.namaOpd}.`);
    }
  };

  const persistEmployees = (next: Employee[]) => {
    setEmployees(next);
    naskahRepo.saveEmployees(next);
  };

  const persistClassifications = (next: ClassificationCode[]) => {
    setClassifications(next);
    naskahRepo.saveClassifications(next);
  };

  const persistActivities = (next: ActivityBundle[]) => {
    setActivities(next);
    naskahRepo.saveActivities(next);
  };

  const persistDocuments = (next: DocumentRecord[]) => {
    setDocuments(next);
    naskahRepo.saveDocuments(next);
  };

  const persistPresets = (next: DesignPreset[]) => {
    setPresets(next);
    naskahRepo.savePresets(next);
  };

  const persistDraftDefaults = (next: DraftExternalDefaults) => {
    setDraftDefaults(next);
    naskahRepo.saveDraftDefaults(next);
  };

  const persistDraftTemplates = (next: DocumentDraftTemplate[]) => {
    setDraftTemplates(next);
    naskahRepo.saveDraftTemplates(next);
  };

  const handleSaveSingleDraftTemplate = (
    tpl: DocumentDraftTemplate,
    setAsDefault = false
  ) => {
    const exists = draftTemplates.some((t) => t.id === tpl.id);
    const base = exists
      ? draftTemplates.map((t) => (t.id === tpl.id ? tpl : t))
      : [...draftTemplates, tpl];

    const finalList = setAsDefault
      ? base.map((t) =>
          t.docType === tpl.docType ? { ...t, isDefault: t.id === tpl.id } : t
        )
      : base;

    persistDraftTemplates(finalList);
  };

  const handleCreateDocument = (
    docType: DocumentType,
    activity?: ActivityBundle,
    chosenTemplate?: DocumentDraftTemplate
  ) => {
    const activeTpl =
      chosenTemplate ||
      draftTemplates.find((t) => t.docType === docType && t.isDefault) ||
      draftTemplates.find((t) => t.docType === docType);

    const created = createDocumentRecord({
      docType,
      opd: activeOpd,
      employees,
      classifications,
      numberingConfigs,
      existingDocuments: documents,
      draftDefaults,
      activity,
      template: activeTpl,
    });
    const nextDocs = [created, ...documents];
    persistDocuments(nextDocs);
    setActiveDoc(created);
    setCurrentView('editor');
    setMobileMenuOpen(false);
    setCommandOpen(false);
    pushToast(`Draf ${DOC_TYPE_LABELS[docType]} baru siap disusun.`);
  };

  const handleGenerateBatchPackage = (
    activity: ActivityBundle,
    types: DocumentType[]
  ) => {
    const createdList = types.map((docType) => {
      const activeTpl =
        draftTemplates.find((t) => t.docType === docType && t.isDefault) ||
        draftTemplates.find((t) => t.docType === docType);
      return createDocumentRecord({
        docType,
        opd: activeOpd,
        employees,
        classifications,
        numberingConfigs,
        existingDocuments: documents,
        draftDefaults,
        activity,
        template: activeTpl,
      });
    });

    persistDocuments([...createdList, ...documents]);
    pushToast(
      `Paket lengkap (${createdList.length} draf: Undangan, Surat Tugas, Daftar Hadir, Notulen) berhasil dibuat.`
    );
  };

  const handleOpenDocument = (doc: DocumentRecord) => {
    setActiveDoc(JSON.parse(JSON.stringify(doc)));
    setCurrentView('editor');
    setMobileMenuOpen(false);
    setCommandOpen(false);
  };

  const handleSaveDoc = (updated: DocumentRecord, options?: { silent?: boolean }) => {
    const exists = documents.some((d) => d.id === updated.id);
    const nextDocs = exists
      ? documents.map((d) => (d.id === updated.id ? updated : d))
      : [updated, ...documents];
    persistDocuments(nextDocs);
    if (!options?.silent) {
      setActiveDoc(updated);
    }
  };

  const handleDuplicateDoc = (doc: DocumentRecord) => {
    const cloned: DocumentRecord = {
      ...JSON.parse(JSON.stringify(doc)),
      id: createId('doc'),
      title: `${doc.title} (Salinan)`,
      status: 'draft',
      tanggalSurat: todayIsoDate(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persistDocuments([cloned, ...documents]);
    setActiveDoc(cloned);
    setCurrentView('editor');
    pushToast('Draf berhasil diduplikasi.');
  };

  const handleChangeDocStatus = (docId: string, status: DocumentStatus) => {
    const next = documents.map((d) =>
      d.id === docId ? { ...d, status, updatedAt: new Date().toISOString() } : d
    );
    persistDocuments(next);
    pushToast('Status draf diperbarui.');
  };

  const handleDeleteDoc = (docId: string) => {
    persistDocuments(documents.filter((d) => d.id !== docId));
    if (activeDoc?.id === docId) {
      setActiveDoc(null);
      setCurrentView('archive');
    }
    pushToast('Draf dihapus dari arsip.');
  };

  const handleSavePreset = (
    nama: string,
    deskripsi: string,
    config: DocumentLayoutConfig
  ) => {
    const preset: DesignPreset = {
      id: createId('preset'),
      nama,
      deskripsi,
      config: JSON.parse(JSON.stringify(config)),
      createdAt: new Date().toISOString(),
    };
    persistPresets([...presets, preset]);
  };

  const handleImportBackup = (data: AppBackupData) => {
    naskahRepo.importBackup(data);
    setOpdProfiles(naskahRepo.getOpdProfiles());
    setActiveOpdId(naskahRepo.getActiveOpdId());
    setEmployees(naskahRepo.getEmployees());
    setClassifications(naskahRepo.getClassifications());
    setActivities(naskahRepo.getActivities());
    setDocuments(naskahRepo.getDocuments());
    setPresets(naskahRepo.getPresets());
    setNumberingConfigs(naskahRepo.getNumberingConfigs());
    setDraftDefaults(naskahRepo.getDraftDefaults());
    setDraftTemplates(naskahRepo.getDraftTemplates());
    pushToast('Cadangan data JSON berhasil dipulihkan.');
  };

  const handleResetSeed = () => {
    naskahRepo.resetToSeed();
    setOpdProfiles(naskahRepo.getOpdProfiles());
    setActiveOpdId(naskahRepo.getActiveOpdId());
    setEmployees(naskahRepo.getEmployees());
    setClassifications(naskahRepo.getClassifications());
    setActivities(naskahRepo.getActivities());
    setDocuments(naskahRepo.getDocuments());
    setPresets(naskahRepo.getPresets());
    setNumberingConfigs(naskahRepo.getNumberingConfigs());
    setDraftDefaults(naskahRepo.getDraftDefaults());
    setDraftTemplates(naskahRepo.getDraftTemplates());
    setActiveDoc(null);
    pushToast('Data aplikasi dikembalikan ke contoh awal.');
  };

  const navItems: Array<{
    id: NavView;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'activities', label: 'Bundel Kegiatan', icon: FolderKanban },
    { id: 'create', label: 'Buat Draf Surat', icon: FilePlus2 },
    { id: 'templates', label: 'Template Draf Baku', icon: FileCog },
    { id: 'archive', label: 'Arsip Draf', icon: Archive },
    { id: 'employees', label: 'Master Pegawai', icon: Users },
    { id: 'opd', label: 'Profil OPD & Kop', icon: Building2 },
    { id: 'classifications', label: 'Kode Klasifikasi', icon: BookOpen },
    { id: 'settings', label: 'Placeholder & Backup', icon: Database },
  ];

  const commandResults = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    const docMatches = documents
      .filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          DOC_TYPE_LABELS[d.type].toLowerCase().includes(q)
      )
      .slice(0, 5);
    const actMatches = activities
      .filter((a) => !q || a.namaKegiatan.toLowerCase().includes(q))
      .slice(0, 3);
    const typeMatches = (Object.keys(DOC_TYPE_LABELS) as DocumentType[]).filter(
      (t) => !q || DOC_TYPE_LABELS[t].toLowerCase().includes(q)
    );
    return { docMatches, actMatches, typeMatches };
  }, [commandQuery, documents, activities]);

  const renderCreateSelector = () => (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200/90 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340]">Buat Draf Dokumen Baru</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Pilih jenis naskah dan template baku yang diinginkan—kalimat statis terisi otomatis sehingga Anda cukup menginput data dinamis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCurrentView('templates')}
          className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0D2340] bg-white hover:bg-[#FDF2F5] hover:text-[#7F1D3A] border border-slate-200 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <FileCog className="w-3.5 h-3.5" />
          Kelola Template Baku
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((t, idx) => {
          const list = draftTemplates.filter((tpl) => tpl.docType === t);
          const defTpl = list.find((tpl) => tpl.isDefault) || list[0];
          const chosenId = selectedCreateTplByType[t] || defTpl?.id;
          const activeTpl = list.find((tpl) => tpl.id === chosenId) || defTpl;

          return (
            <div
              key={t}
              style={{ '--stagger-i': Math.min(idx, 8) } as React.CSSProperties}
              className="animate-stagger card-interactive bg-white border border-slate-200/90 rounded-xl p-5 hover:border-[#7F1D3A]/45 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#0D2340]/70 tabular-nums">
                    Ref: {numberingConfigs[t]?.defaultKode || '-'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTemplateFocusDocType(t);
                      setCurrentView('templates');
                    }}
                    className="text-[11px] font-medium text-slate-500 hover:text-[#7F1D3A] transition-colors"
                  >
                    Sesuaikan Template
                  </button>
                </div>

                <div className="text-base font-semibold text-slate-900">
                  {DOC_TYPE_LABELS[t]}
                </div>

                {list.length > 1 ? (
                  <select
                    value={activeTpl?.id || ''}
                    onChange={(e) =>
                      setSelectedCreateTplByType((prev) => ({
                        ...prev,
                        [t]: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-[11px] bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#0D2340]"
                    aria-label={`Pilih varian template ${DOC_TYPE_LABELS[t]}`}
                  >
                    {list.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.namaTemplate}
                        {tpl.isDefault ? ' (Default)' : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-[11px] text-slate-500 truncate">
                    Template: {activeTpl?.namaTemplate || 'Standar'}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleCreateDocument(t, undefined, activeTpl)}
                className="btn-tactile w-full py-2 px-3 text-xs font-semibold text-[#7F1D3A] bg-[#FDF2F5] hover:bg-[#7F1D3A] hover:text-white border border-[#7F1D3A]/20 rounded-lg transition-colors text-center"
              >
                Susun Draf {DOC_TYPE_LABELS[t]} →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex overflow-hidden bg-[#F4F6FA] print:h-auto print:overflow-visible print:block">
      {/* Sidebar Desktop (Dapat Di-minimize / Collapse) */}
      <aside
        className={`no-print hidden md:flex md:flex-col bg-gradient-to-b from-[#071324] via-[#0B1F3A] to-[#122B4E] text-slate-100 shrink-0 border-r border-[#071324] shadow-lg transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
          sidebarCollapsed ? 'md:w-[76px]' : 'md:w-64'
        }`}
      >
        <div
          className={`py-4 border-b border-white/10 flex items-center ${
            sidebarCollapsed ? 'px-2 justify-center' : 'px-4 justify-between gap-2'
          }`}
        >
          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3 min-w-0'}`}>
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) toggleSidebarCollapsed();
              }}
              title={sidebarCollapsed ? 'Perluas menu samping' : 'TOS-Wo — Template Otomatis Surat Wokey'}
              className={`w-9 h-9 rounded-xl bg-gradient-to-br from-[#7F1D3A] to-[#982447] border border-white/15 flex items-center justify-center text-[10px] font-extrabold tracking-tight text-white shadow-sm shrink-0 ${
                sidebarCollapsed ? 'cursor-pointer hover:scale-105 transition-transform' : 'cursor-default'
              }`}
            >
              TOS
            </button>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-tight text-white truncate">
                  TOS-Wo
                </div>
                <div className="text-[10px] font-medium text-rose-200/90 truncate">
                  Template Otomatis Surat Wokey
                </div>
                <div className="text-[10px] text-slate-300/80 mt-0.5 truncate">
                  {activeOpd.namaOpd}
                </div>
              </div>
            )}
          </div>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title="Perkecil menu samping"
              aria-label="Perkecil menu samping"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        <nav className={`flex-1 py-4 space-y-1 overflow-y-auto ${sidebarCollapsed ? 'px-2' : 'px-3'}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentView === item.id ||
              (item.id === 'create' && currentView === 'editor');
            return (
              <button
                key={item.id}
                type="button"
                title={sidebarCollapsed ? item.label : undefined}
                aria-label={item.label}
                onMouseEnter={(e) => {
                  if (!sidebarCollapsed) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredNavTooltip({
                    label: item.label,
                    top: rect.top + rect.height / 2,
                  });
                }}
                onMouseLeave={() => {
                  if (sidebarCollapsed) setHoveredNavTooltip(null);
                }}
                onClick={() => {
                  setCurrentView(item.id);
                  setHoveredNavTooltip(null);
                }}
                className={`btn-tactile w-full flex items-center text-xs font-medium rounded-xl transition-all duration-150 whitespace-nowrap ${
                  sidebarCollapsed
                    ? 'justify-center px-0 py-2.5'
                    : 'gap-2.5 px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7F1D3A] to-[#982447] text-white shadow-md shadow-[#071324]/40 border border-white/15'
                    : 'text-slate-300 hover:bg-white/[0.08] hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className={`p-3 border-t border-white/10 ${sidebarCollapsed ? 'px-2 space-y-2' : ''}`}>
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title="Perluas menu samping"
              aria-label="Perluas menu samping"
              className="w-full py-2 flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white border border-white/10 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          <div
            title={`${documents.length} Draf Tersimpan`}
            className={`rounded-xl bg-white/[0.05] border border-white/10 text-[11px] text-slate-300 flex items-center ${
              sidebarCollapsed ? 'justify-center py-2 px-1' : 'justify-between px-3 py-2.5'
            }`}
          >
            {!sidebarCollapsed && <span>Draf Tersimpan</span>}
            <span className="font-mono tabular-nums font-semibold text-white">
              {documents.length}
            </span>
          </div>
        </div>
      </aside>

      {/* Tooltip Mengambang saat Sidebar Di-minimize */}
      {sidebarCollapsed && hoveredNavTooltip && (
        <div
          style={{ top: `${hoveredNavTooltip.top}px`, left: '84px' }}
          className="no-print hidden md:block fixed z-50 px-3 py-1.5 rounded-lg bg-[#071324] text-white text-xs font-medium shadow-xl border border-[#7F1D3A]/60 pointer-events-none whitespace-nowrap animate-tooltip-pop"
        >
          {hoveredNavTooltip.label}
        </div>
      )}

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#071324]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="animate-modal-in relative w-64 max-w-[80vw] bg-gradient-to-b from-[#071324] via-[#0B1F3A] to-[#122B4E] text-slate-100 flex flex-col z-10 shadow-2xl">
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7F1D3A] to-[#982447] flex items-center justify-center text-[10px] font-extrabold text-white shrink-0">
                  TOS
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight truncate">TOS-Wo</div>
                  <div className="text-[10px] text-rose-200/90 truncate">
                    Template Otomatis Surat Wokey
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-300 hover:text-white rounded-md hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  currentView === item.id ||
                  (item.id === 'create' && currentView === 'editor');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-xl transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-[#7F1D3A] to-[#982447] text-white'
                        : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden print:overflow-visible print:block">
        <header className="no-print min-h-14 px-4 sm:px-6 py-2 md:py-0 bg-white/90 backdrop-blur-md border-b border-slate-200/90 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:text-[#0D2340] rounded-lg hover:bg-slate-100"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title={sidebarCollapsed ? 'Perluas menu samping' : 'Perkecil menu samping'}
              aria-label={sidebarCollapsed ? 'Perluas menu samping' : 'Perkecil menu samping'}
              className="hidden md:inline-flex p-1.5 text-slate-500 hover:text-[#7F1D3A] hover:bg-[#FDF2F5] rounded-lg transition-colors shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
            <span className="text-sm font-semibold text-[#0D2340] whitespace-nowrap truncate">
              {currentView === 'editor' && activeDoc
                ? DOC_TYPE_LABELS[activeDoc.type]
                : navItems.find((n) => n.id === currentView)?.label || 'TOS-Wo'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
              <select
                value={activeOpd.id}
                onChange={(e) => persistActiveOpdId(e.target.value)}
                className="max-w-[145px] lg:max-w-[180px] xl:max-w-[220px] px-2.5 py-1.5 text-xs bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#0D2340] font-medium truncate"
                aria-label="Pilih Profil OPD Aktif"
              >
                {opdProfiles.map((opd) => (
                  <option key={opd.id} value={opd.id}>
                    {opd.namaOpd}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setCommandOpen(true);
                  setCommandQuery('');
                }}
                className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-600 bg-[#F4F6FA] hover:bg-[#FDF2F5] hover:text-[#7F1D3A] hover:border-[#7F1D3A]/30 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                title="Pencarian Cepat (Ctrl+K)"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden 2xl:inline">Cari Cepat</span>
                <kbd className="font-mono text-[10px] text-slate-400">⌘K</kbd>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('create')}
              className="btn-tactile btn-sheen inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg shadow-xs whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Buat Draf
            </button>

            <div
              className="hidden md:flex items-center gap-1.5 pl-2.5 border-l border-slate-200/90 text-xs font-medium text-[#0D2340] tabular-nums whitespace-nowrap shrink-0"
              aria-label="Waktu realtime"
            >
              <Clock className="w-3.5 h-3.5 text-[#7F1D3A] shrink-0" />
              <span>{formatWaktuRealtimeIndonesia(now, activeOpd.zonaWaktu)}</span>
            </div>
          </div>

          <div
            className="md:hidden w-full pt-1.5 border-t border-slate-100 flex items-center justify-end gap-1.5 text-[11px] font-medium text-[#0D2340] tabular-nums whitespace-nowrap"
            aria-label="Waktu realtime"
          >
            <Clock className="w-3 h-3 text-[#7F1D3A] shrink-0" />
            <span>{formatWaktuRealtimeIndonesia(now, activeOpd.zonaWaktu)}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto workspace-scroll print-only-container">
          <div key={currentView} className="animate-view-enter h-full print:h-auto">
            {currentView === 'dashboard' && (
              <DashboardView
                opd={activeOpd}
                documents={documents}
                activities={activities}
                employees={employees}
                onCreateStandalone={(type) => handleCreateDocument(type)}
                onGenerateFromActivity={(act, type) => handleCreateDocument(type, act)}
                onOpenDocument={handleOpenDocument}
                onNavigate={(view) => setCurrentView(view)}
              />
            )}

            {currentView === 'activities' && (
              <ActivitiesView
                activities={activities}
                employees={employees}
                documents={documents}
                onSaveActivities={persistActivities}
                onGenerateDocument={(act, type) => handleCreateDocument(type, act)}
                onGenerateBatchPackage={handleGenerateBatchPackage}
                onOpenDocument={handleOpenDocument}
                onNotify={pushToast}
              />
            )}

            {currentView === 'create' && renderCreateSelector()}

            {currentView === 'templates' && (
              <DraftTemplatesView
                templates={draftTemplates}
                opd={activeOpd}
                initialDocType={templateFocusDocType}
                onSaveTemplates={persistDraftTemplates}
                onCreateFromTemplate={(docType, tpl) =>
                  handleCreateDocument(docType, undefined, tpl)
                }
                onNotify={pushToast}
              />
            )}

            {currentView === 'editor' && activeDoc && (
              <DocumentEditorWorkspace
                doc={activeDoc}
                opdProfiles={opdProfiles}
                employees={employees}
                classifications={classifications}
                presets={presets}
                draftTemplates={draftTemplates}
                onChangeDoc={(updater) =>
                  setActiveDoc((prev) => (prev ? updater(prev) : prev))
                }
                onSaveDoc={handleSaveDoc}
                onSavePreset={handleSavePreset}
                onSaveDraftTemplate={handleSaveSingleDraftTemplate}
                onUpdateOpd={(nextOpd) =>
                  persistOpdProfiles(
                    opdProfiles.map((o) => (o.id === nextOpd.id ? nextOpd : o))
                  )
                }
                onOpenTemplateManager={(docType) => {
                  if (docType) setTemplateFocusDocType(docType);
                  setCurrentView('templates');
                }}
                onNotify={pushToast}
                onBack={() => setCurrentView('archive')}
              />
            )}

            {currentView === 'archive' && (
              <ArchiveView
                documents={documents}
                opdProfiles={opdProfiles}
                onEditDocument={handleOpenDocument}
                onDuplicateDocument={handleDuplicateDoc}
                onChangeStatus={handleChangeDocStatus}
                onDeleteDocument={handleDeleteDoc}
                onCreateNew={() => setCurrentView('create')}
                onNotify={pushToast}
              />
            )}

            {currentView === 'employees' && (
              <EmployeesView
                employees={employees}
                onSaveEmployees={persistEmployees}
                onNotify={pushToast}
              />
            )}

            {currentView === 'opd' && (
              <OpdProfileView
                opdProfiles={opdProfiles}
                activeOpdId={activeOpd.id}
                presets={presets}
                onSaveProfiles={persistOpdProfiles}
                onSetActiveOpdId={persistActiveOpdId}
                onDeletePreset={(id) =>
                  persistPresets(presets.filter((p) => p.id !== id))
                }
                onNotify={pushToast}
              />
            )}

            {currentView === 'classifications' && (
              <ClassificationsView
                classifications={classifications}
                onSaveClassifications={persistClassifications}
                onNotify={pushToast}
              />
            )}

            {currentView === 'settings' && (
              <SettingsBackupView
                draftDefaults={draftDefaults}
                onSaveDraftDefaults={(next) => {
                  persistDraftDefaults(next);
                  pushToast('Pengaturan placeholder default tersimpan.');
                }}
                onExportBackup={() => naskahRepo.exportBackup()}
                onImportBackup={handleImportBackup}
                onResetSeed={handleResetSeed}
              />
            )}
          </div>
        </main>
      </div>

      {/* Command Palette / Pencarian Cepat (Ctrl+K) */}
      {commandOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#071324]/60 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 bg-[#0D2340]/[0.03]">
              <Search className="w-4 h-4 text-[#7F1D3A] shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Cari draf surat, bundel kegiatan, atau buat naskah baru..."
                className="no-global-ring flex-1 text-sm text-slate-900 bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-xs text-slate-400 hover:text-[#7F1D3A] font-mono"
              >
                ESC
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-4">
              {commandResults.docMatches.length > 0 && (
                <div>
                  <div className="px-2 text-[11px] font-semibold text-[#0D2340]/70 mb-1">
                    Draf Surat Tersimpan
                  </div>
                  <div className="space-y-0.5">
                    {commandResults.docMatches.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleOpenDocument(d)}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#FDF2F5]/70 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-3.5 h-3.5 text-[#0D2340] shrink-0" />
                          <span className="text-xs font-medium text-slate-900 truncate">
                            {d.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                          {resolveDraftNomor(d) || DOC_TYPE_LABELS[d.type]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {commandResults.actMatches.length > 0 && (
                <div>
                  <div className="px-2 text-[11px] font-semibold text-[#0D2340]/70 mb-1">
                    Bundel Kegiatan
                  </div>
                  <div className="space-y-0.5">
                    {commandResults.actMatches.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setCurrentView('activities');
                          setCommandOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#FDF2F5]/70 flex items-center gap-2 transition-colors"
                      >
                        <FolderKanban className="w-3.5 h-3.5 text-[#7F1D3A] shrink-0" />
                        <span className="text-xs text-slate-800 truncate">{a.namaKegiatan}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {commandResults.typeMatches.length > 0 && (
                <div>
                  <div className="px-2 text-[11px] font-semibold text-[#0D2340]/70 mb-1">
                    Buat Draf Baru
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {commandResults.typeMatches.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleCreateDocument(t)}
                        className="text-left px-2.5 py-2 rounded-lg border border-slate-200 hover:border-[#7F1D3A]/50 hover:bg-[#FDF2F5]/70 hover:text-[#7F1D3A] text-xs font-medium text-slate-800 transition-colors"
                      >
                        + {DOC_TYPE_LABELS[t]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Stack */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="animate-toast-in pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 bg-[#0D2340] text-white text-xs font-medium rounded-xl shadow-xl border border-[#7F1D3A]/60"
            >
              <CheckCircle2 className="w-4 h-4 text-rose-300 shrink-0" />
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
