"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useTransition,
} from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { translatePagesKey } from "@/features/pages/lib/i18n";
import { createSectionId } from "@/features/pages/lib/sections/defaults";
import {
  documentReducer,
  type DocumentAction,
  type DocumentState,
} from "@/features/pages/lib/history/document-reducer";
import {
  canRedo,
  canUndo,
  createHistoryState,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryState,
} from "@/features/pages/lib/history/undo-redo";
import {
  publishLandingPageAction,
  updateLandingPageAction,
} from "@/features/pages/actions/page-actions";
import type {
  DeviceBreakpoint,
  LandingPageRevisionRow,
  LandingPageGlobalComponentRow,
  LandingPageMediaRow,
  LandingPageMediaFolderRow,
  LandingPageSavedSectionRow,
  LandingPageStatus,
  PageDocument,
  PageSeo,
} from "@/features/pages/lib/types";
import { BuilderCanvas } from "@/features/pages/ui/builder/builder-canvas";
import { BuilderLeftSidebar } from "@/features/pages/ui/builder/builder-left-sidebar";
import { BuilderRightSidebar } from "@/features/pages/ui/builder/builder-right-sidebar";
import { BuilderToolbar } from "@/features/pages/ui/builder/builder-toolbar";
import { HistoryDrawer } from "@/features/pages/ui/builder/history-drawer";

type PageBuilderProps = {
  pageId: string;
  storeId: string;
  storeSlug: string;
  initialName: string;
  initialSlug: string;
  initialStatus: LandingPageStatus;
  initialDocument: PageDocument;
  initialSeo: PageSeo;
  revisions: LandingPageRevisionRow[];
  savedSections: LandingPageSavedSectionRow[];
  globalComponents: LandingPageGlobalComponentRow[];
  media: LandingPageMediaRow[];
  mediaFolders: LandingPageMediaFolderRow[];
};

type BuilderContextValue = {
  pageId: string;
  storeId: string;
  storeSlug: string;
  status: LandingPageStatus;
  breakpoint: DeviceBreakpoint;
  setBreakpoint: (bp: DeviceBreakpoint) => void;
  selectedSectionId: string | null;
  setSelectedSectionId: (id: string | null) => void;
  dispatch: (action: DocumentAction) => void;
  state: DocumentState;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  savedSections: LandingPageSavedSectionRow[];
  globalComponents: LandingPageGlobalComponentRow[];
  media: LandingPageMediaRow[];
  mediaFolders: LandingPageMediaFolderRow[];
};

const BuilderContext = createContext<BuilderContextValue | null>(null);

export function usePageBuilder() {
  const ctx = useContext(BuilderContext);
  if (!ctx) throw new Error("usePageBuilder must be used within PageBuilder");
  return ctx;
}

export function PageBuilder(props: PageBuilderProps) {
  const t = useTranslations("pages");
  const [breakpoint, setBreakpoint] = useState<DeviceBreakpoint>("desktop");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null,
  );
  const [historyOpen, setHistoryOpen] = useState(false);
  const [status, setStatus] = useState(props.initialStatus);
  const [saving, startSaveTransition] = useTransition();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialState: DocumentState = {
    name: props.initialName,
    slug: props.initialSlug,
    document: props.initialDocument,
    seo: props.initialSeo,
  };

  const [history, setHistory] = useState<HistoryState>(() =>
    createHistoryState(initialState),
  );

  const dispatch = useCallback((action: DocumentAction) => {
    setHistory((h) => {
      const nextPresent = documentReducer(h.present, action);
      return pushHistory(h, nextPresent);
    });
  }, []);

  const undo = useCallback(() => setHistory((h) => undoHistory(h)), []);
  const redo = useCallback(() => setHistory((h) => redoHistory(h)), []);

  const save = useCallback(
    (label?: Parameters<typeof t>[0]) => {
      startSaveTransition(async () => {
        const { present } = history;
        const result = await updateLandingPageAction({
          pageId: props.pageId,
          name: present.name,
          slug: present.slug,
          document: present.document,
          seo: present.seo,
        });
        if (result.success) {
          if (label) toast.success(t(label));
        } else {
          toast.error(translatePagesKey(t, `errors.${result.error ?? "unknown"}`));
        }
      });
    },
    [history, props.pageId, t],
  );

  const debouncedSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(), 2000);
  }, [save]);

  useEffect(() => {
    debouncedSave();
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [history.present, debouncedSave]);

  const publish = useCallback(() => {
    startSaveTransition(async () => {
      await updateLandingPageAction({
        pageId: props.pageId,
        name: history.present.name,
        slug: history.present.slug,
        document: history.present.document,
        seo: history.present.seo,
      });
      const result = await publishLandingPageAction({ pageId: props.pageId });
      if (result.success) {
        setStatus("published");
        toast.success(t("toast.published"));
      } else {
        toast.error(translatePagesKey(t, `errors.${result.error ?? "unknown"}`));
      }
    });
  }, [history.present, props.pageId, t]);

  const ctx = useMemo<BuilderContextValue>(
    () => ({
      pageId: props.pageId,
      storeId: props.storeId,
      storeSlug: props.storeSlug,
      status,
      breakpoint,
      setBreakpoint,
      selectedSectionId,
      setSelectedSectionId,
      dispatch,
      state: history.present,
      undo,
      redo,
      canUndo: canUndo(history),
      canRedo: canRedo(history),
      savedSections: props.savedSections,
      globalComponents: props.globalComponents,
      media: props.media,
      mediaFolders: props.mediaFolders,
    }),
    [
      props,
      status,
      breakpoint,
      selectedSectionId,
      dispatch,
      history,
      undo,
      redo,
    ],
  );

  return (
    <BuilderContext.Provider value={ctx}>
      <div className="fixed inset-0 z-50 flex flex-col bg-background">
        <BuilderToolbar
          saving={saving}
          onSave={() => save("toast.saved")}
          onPublish={publish}
          onHistoryOpen={() => setHistoryOpen(true)}
        />
        <div className="flex min-h-0 flex-1">
          <BuilderLeftSidebar />
          <BuilderCanvas />
          <BuilderRightSidebar />
        </div>
        <HistoryDrawer
          open={historyOpen}
          onOpenChange={setHistoryOpen}
          pageId={props.pageId}
          revisions={props.revisions}
          onRestored={() => window.location.reload()}
        />
      </div>
    </BuilderContext.Provider>
  );
}

export function useBuilderSectionActions() {
  const { dispatch, setSelectedSectionId } = usePageBuilder();

  return {
    addSection: (section: Parameters<typeof dispatch>[0] extends infer A
      ? A extends { type: "ADD_SECTION"; section: infer S }
        ? S
        : never
      : never) => {
      dispatch({ type: "ADD_SECTION", section });
    },
    removeSection: (sectionId: string) => {
      dispatch({ type: "REMOVE_SECTION", sectionId });
      setSelectedSectionId(null);
    },
    duplicateSection: (sectionId: string) => {
      dispatch({
        type: "DUPLICATE_SECTION",
        sectionId,
        newId: createSectionId(),
      });
    },
    toggleHidden: (sectionId: string) => {
      dispatch({ type: "TOGGLE_SECTION_HIDDEN", sectionId });
    },
  };
}
