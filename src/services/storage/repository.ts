import {
  ActivityBundle,
  AppBackupData,
  ClassificationCode,
  DesignPreset,
  DocumentDraftTemplate,
  DocumentRecord,
  DocumentType,
  DraftExternalDefaults,
  Employee,
  NumberingFormatConfig,
  OpdProfile,
} from '../../types/naskah';
import {
  DEFAULT_DRAFT_DEFAULTS,
  DEFAULT_LAYOUT_CONFIG,
  SEED_ACTIVITIES,
  SEED_CLASSIFICATIONS,
  SEED_DOCUMENTS,
  SEED_EMPLOYEES,
  SEED_NUMBERING_CONFIGS,
  SEED_OPD_PROFILES,
  SEED_PRESETS,
} from '../../data/seed';
import { DEFAULT_STATIC_TEMPLATES } from '../../data/draftTemplates';

const STORAGE_KEYS = {
  INITIALIZED: 'tatanaskah_opd_initialized_v2',
  OPD_PROFILES: 'tatanaskah_opd_profiles_v1',
  ACTIVE_OPD_ID: 'tatanaskah_active_opd_id_v1',
  EMPLOYEES: 'tatanaskah_employees_v1',
  CLASSIFICATIONS: 'tatanaskah_classifications_v1',
  ACTIVITIES: 'tatanaskah_activities_v1',
  DOCUMENTS: 'tatanaskah_documents_v1',
  PRESETS: 'tatanaskah_presets_v1',
  NUMBERING: 'tatanaskah_numbering_v1',
  DRAFT_DEFAULTS: 'tatanaskah_draft_defaults_v1',
  DRAFT_TEMPLATES: 'tatanaskah_draft_templates_v1',
  ARIAL_DEFAULT_MIGRATED: 'tatanaskah_arial_default_v1',
} as const;

export interface NaskahRepository {
  ensureInitialized(): void;
  getOpdProfiles(): OpdProfile[];
  saveOpdProfiles(profiles: OpdProfile[]): void;
  getActiveOpdId(): string;
  setActiveOpdId(id: string): void;

  getEmployees(): Employee[];
  saveEmployees(employees: Employee[]): void;

  getClassifications(): ClassificationCode[];
  saveClassifications(items: ClassificationCode[]): void;

  getActivities(): ActivityBundle[];
  saveActivities(items: ActivityBundle[]): void;

  getDocuments(): DocumentRecord[];
  saveDocuments(items: DocumentRecord[]): void;

  getPresets(): DesignPreset[];
  savePresets(items: DesignPreset[]): void;

  getNumberingConfigs(): Record<DocumentType, NumberingFormatConfig>;
  saveNumberingConfigs(configs: Record<DocumentType, NumberingFormatConfig>): void;

  getDraftDefaults(): DraftExternalDefaults;
  saveDraftDefaults(defaults: DraftExternalDefaults): void;

  getDraftTemplates(): DocumentDraftTemplate[];
  saveDraftTemplates(items: DocumentDraftTemplate[]): void;

  exportBackup(): AppBackupData;
  importBackup(data: AppBackupData): void;
  resetToSeed(): AppBackupData;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function normalizeOpdProfile(p: OpdProfile): OpdProfile {
  const rawLibrary = Array.isArray(p.kopLibrary) ? p.kopLibrary : [];
  const hasMainInLib =
    !p.kopGambarPenuh || rawLibrary.some((item) => item.dataUrl === p.kopGambarPenuh);
  const kopLibrary = hasMainInLib
    ? rawLibrary
    : [
        {
          id: `kop-seed-${p.id}`,
          nama: `Kop Surat ${p.namaOpd || 'OPD'}`,
          dataUrl: p.kopGambarPenuh,
          createdAt: new Date().toISOString(),
        },
        ...rawLibrary,
      ];

  return {
    ...SEED_OPD_PROFILES[0],
    ...p,
    defaultFontFamily: p.defaultFontFamily || 'Arial',
    kopLibrary,
    kopStyle: {
      ...SEED_OPD_PROFILES[0].kopStyle,
      ...(p.kopStyle || {}),
    },
    defaultSigner: {
      ...SEED_OPD_PROFILES[0].defaultSigner,
      ...(p.defaultSigner || {}),
    },
  };
}

function normalizeDocumentRecord(d: DocumentRecord): DocumentRecord {
  const defaults = DEFAULT_DRAFT_DEFAULTS;
  return {
    ...d,
    draftNumberMode: d.draftNumberMode || defaults.defaultNumberMode,
    draftDateMode: d.draftDateMode || defaults.defaultDateMode,
    draftSignatureMode: d.draftSignatureMode || defaults.defaultSignatureMode,
    nomorPlaceholderText: d.nomorPlaceholderText ?? defaults.nomorPlaceholder,
    tanggalPlaceholderText: d.tanggalPlaceholderText ?? defaults.tanggalPlaceholder,
    ttePlaceholders: {
      jabatanVar: d.ttePlaceholders?.jabatanVar ?? defaults.tteJabatanVar,
      signVar: d.ttePlaceholders?.signVar ?? defaults.tteSignVar,
      namaVar: d.ttePlaceholders?.namaVar ?? defaults.tteNamaVar,
      nipVar: d.ttePlaceholders?.nipVar ?? defaults.tteNipVar,
    },
    layout: {
      ...DEFAULT_LAYOUT_CONFIG,
      ...(d.layout || {}),
      tujuanPrefixMode: d.layout?.tujuanPrefixMode || DEFAULT_LAYOUT_CONFIG.tujuanPrefixMode,
      sectionOrder: Array.isArray(d.layout?.sectionOrder) ? d.layout.sectionOrder : undefined,
      hiddenSections: Array.isArray(d.layout?.hiddenSections) ? d.layout.hiddenSections : undefined,
      kopOverride: {
        ...DEFAULT_LAYOUT_CONFIG.kopOverride,
        ...(d.layout?.kopOverride || {}),
      },
    },
  };
}

class LocalStorageNaskahRepository implements NaskahRepository {
  ensureInitialized(): void {
    if (typeof window === 'undefined') return;
    const isInit = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!isInit) {
      this.resetToSeed();
      return;
    }

    const migratedArial = window.localStorage.getItem(STORAGE_KEYS.ARIAL_DEFAULT_MIGRATED);
    if (!migratedArial) {
      const profiles = readJson<OpdProfile[]>(STORAGE_KEYS.OPD_PROFILES, SEED_OPD_PROFILES);
      if (Array.isArray(profiles) && profiles.length > 0) {
        const nextProfiles = profiles.map((opd) => ({
          ...opd,
          defaultFontFamily:
            !opd.defaultFontFamily || opd.defaultFontFamily === 'Times New Roman'
              ? ('Arial' as const)
              : opd.defaultFontFamily,
          kopStyle: {
            ...SEED_OPD_PROFILES[0].kopStyle,
            ...(opd.kopStyle || {}),
            kopFontFamily:
              !opd.kopStyle?.kopFontFamily || opd.kopStyle.kopFontFamily === 'Times New Roman'
                ? ('Arial' as const)
                : opd.kopStyle.kopFontFamily,
          },
        }));
        writeJson(STORAGE_KEYS.OPD_PROFILES, nextProfiles);
      }

      const docs = readJson<DocumentRecord[]>(STORAGE_KEYS.DOCUMENTS, SEED_DOCUMENTS);
      if (Array.isArray(docs) && docs.length > 0) {
        const nextDocs = docs.map((d) => ({
          ...d,
          layout: {
            ...d.layout,
            fontFamily:
              !d.layout?.fontFamily || d.layout.fontFamily === 'Times New Roman'
                ? ('Arial' as const)
                : d.layout.fontFamily,
          },
        }));
        writeJson(STORAGE_KEYS.DOCUMENTS, nextDocs);
      }

      const presets = readJson<DesignPreset[]>(STORAGE_KEYS.PRESETS, SEED_PRESETS);
      if (Array.isArray(presets) && presets.length > 0) {
        const nextPresets = presets.map((p) =>
          p.id === 'preset-setda-a4'
            ? {
                ...p,
                nama: 'Standar Setda A4 (Arial)',
                deskripsi:
                  'Format standar Permendagri A4 portrait dengan Arial 11pt dan kop garis ganda.',
                config: {
                  ...p.config,
                  fontFamily: 'Arial' as const,
                },
              }
            : p
        );
        writeJson(STORAGE_KEYS.PRESETS, nextPresets);
      }

      window.localStorage.setItem(STORAGE_KEYS.ARIAL_DEFAULT_MIGRATED, 'true');
    }
  }

  getOpdProfiles(): OpdProfile[] {
    this.ensureInitialized();
    const list = readJson(STORAGE_KEYS.OPD_PROFILES, SEED_OPD_PROFILES);
    return list.map(normalizeOpdProfile);
  }

  saveOpdProfiles(profiles: OpdProfile[]): void {
    writeJson(STORAGE_KEYS.OPD_PROFILES, profiles);
  }

  getActiveOpdId(): string {
    this.ensureInitialized();
    return readJson(STORAGE_KEYS.ACTIVE_OPD_ID, SEED_OPD_PROFILES[0].id);
  }

  setActiveOpdId(id: string): void {
    writeJson(STORAGE_KEYS.ACTIVE_OPD_ID, id);
  }

  getEmployees(): Employee[] {
    this.ensureInitialized();
    return readJson(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
  }

  saveEmployees(employees: Employee[]): void {
    writeJson(STORAGE_KEYS.EMPLOYEES, employees);
  }

  getClassifications(): ClassificationCode[] {
    this.ensureInitialized();
    return readJson(STORAGE_KEYS.CLASSIFICATIONS, SEED_CLASSIFICATIONS);
  }

  saveClassifications(items: ClassificationCode[]): void {
    writeJson(STORAGE_KEYS.CLASSIFICATIONS, items);
  }

  getActivities(): ActivityBundle[] {
    this.ensureInitialized();
    return readJson(STORAGE_KEYS.ACTIVITIES, SEED_ACTIVITIES);
  }

  saveActivities(items: ActivityBundle[]): void {
    writeJson(STORAGE_KEYS.ACTIVITIES, items);
  }

  getDocuments(): DocumentRecord[] {
    this.ensureInitialized();
    const docs = readJson(STORAGE_KEYS.DOCUMENTS, SEED_DOCUMENTS);
    return docs.map(normalizeDocumentRecord);
  }

  saveDocuments(items: DocumentRecord[]): void {
    writeJson(STORAGE_KEYS.DOCUMENTS, items);
  }

  getPresets(): DesignPreset[] {
    this.ensureInitialized();
    return readJson(STORAGE_KEYS.PRESETS, SEED_PRESETS);
  }

  savePresets(items: DesignPreset[]): void {
    writeJson(STORAGE_KEYS.PRESETS, items);
  }

  getNumberingConfigs(): Record<DocumentType, NumberingFormatConfig> {
    this.ensureInitialized();
    const stored = readJson(STORAGE_KEYS.NUMBERING, SEED_NUMBERING_CONFIGS);
    return {
      ...SEED_NUMBERING_CONFIGS,
      ...stored,
    };
  }

  saveNumberingConfigs(configs: Record<DocumentType, NumberingFormatConfig>): void {
    writeJson(STORAGE_KEYS.NUMBERING, configs);
  }

  getDraftDefaults(): DraftExternalDefaults {
    this.ensureInitialized();
    return {
      ...DEFAULT_DRAFT_DEFAULTS,
      ...readJson(STORAGE_KEYS.DRAFT_DEFAULTS, DEFAULT_DRAFT_DEFAULTS),
    };
  }

  saveDraftDefaults(defaults: DraftExternalDefaults): void {
    writeJson(STORAGE_KEYS.DRAFT_DEFAULTS, defaults);
  }

  getDraftTemplates(): DocumentDraftTemplate[] {
    this.ensureInitialized();
    const stored = readJson<DocumentDraftTemplate[]>(
      STORAGE_KEYS.DRAFT_TEMPLATES,
      DEFAULT_STATIC_TEMPLATES
    );
    const list = Array.isArray(stored) && stored.length > 0 ? [...stored] : [];
    // Pastikan setiap jenis surat minimal punya 1 template default
    for (const def of DEFAULT_STATIC_TEMPLATES) {
      if (!list.some((t) => t.docType === def.docType)) {
        list.push(JSON.parse(JSON.stringify(def)));
      }
    }
    return list;
  }

  saveDraftTemplates(items: DocumentDraftTemplate[]): void {
    writeJson(STORAGE_KEYS.DRAFT_TEMPLATES, items);
  }

  exportBackup(): AppBackupData {
    return {
      version: 3,
      exportedAt: new Date().toISOString(),
      opdProfiles: this.getOpdProfiles(),
      activeOpdId: this.getActiveOpdId(),
      employees: this.getEmployees(),
      classifications: this.getClassifications(),
      activities: this.getActivities(),
      documents: this.getDocuments(),
      presets: this.getPresets(),
      numberingConfigs: this.getNumberingConfigs(),
      draftDefaults: this.getDraftDefaults(),
      draftTemplates: this.getDraftTemplates(),
    };
  }

  importBackup(data: AppBackupData): void {
    if (!data || typeof data !== 'object') {
      throw new Error('Format berkas cadangan tidak valid.');
    }
    if (Array.isArray(data.opdProfiles) && data.opdProfiles.length > 0) {
      this.saveOpdProfiles(data.opdProfiles.map(normalizeOpdProfile));
    }
    if (typeof data.activeOpdId === 'string' && data.activeOpdId) {
      this.setActiveOpdId(data.activeOpdId);
    }
    if (Array.isArray(data.employees)) {
      this.saveEmployees(data.employees);
    }
    if (Array.isArray(data.classifications)) {
      this.saveClassifications(data.classifications);
    }
    if (Array.isArray(data.activities)) {
      this.saveActivities(data.activities);
    }
    if (Array.isArray(data.documents)) {
      this.saveDocuments(data.documents.map(normalizeDocumentRecord));
    }
    if (Array.isArray(data.presets)) {
      this.savePresets(data.presets);
    }
    if (data.numberingConfigs && typeof data.numberingConfigs === 'object') {
      this.saveNumberingConfigs(data.numberingConfigs);
    }
    if (data.draftDefaults && typeof data.draftDefaults === 'object') {
      this.saveDraftDefaults({ ...DEFAULT_DRAFT_DEFAULTS, ...data.draftDefaults });
    }
    if (Array.isArray(data.draftTemplates) && data.draftTemplates.length > 0) {
      this.saveDraftTemplates(data.draftTemplates);
    }
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  resetToSeed(): AppBackupData {
    writeJson(STORAGE_KEYS.OPD_PROFILES, SEED_OPD_PROFILES);
    writeJson(STORAGE_KEYS.ACTIVE_OPD_ID, SEED_OPD_PROFILES[0].id);
    writeJson(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
    writeJson(STORAGE_KEYS.CLASSIFICATIONS, SEED_CLASSIFICATIONS);
    writeJson(STORAGE_KEYS.ACTIVITIES, SEED_ACTIVITIES);
    writeJson(STORAGE_KEYS.DOCUMENTS, SEED_DOCUMENTS);
    writeJson(STORAGE_KEYS.PRESETS, SEED_PRESETS);
    writeJson(STORAGE_KEYS.NUMBERING, SEED_NUMBERING_CONFIGS);
    writeJson(STORAGE_KEYS.DRAFT_DEFAULTS, DEFAULT_DRAFT_DEFAULTS);
    writeJson(STORAGE_KEYS.DRAFT_TEMPLATES, DEFAULT_STATIC_TEMPLATES);
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    window.localStorage.setItem(STORAGE_KEYS.ARIAL_DEFAULT_MIGRATED, 'true');
    return this.exportBackup();
  }
}

export const naskahRepo: NaskahRepository = new LocalStorageNaskahRepository();
