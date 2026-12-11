import { createContext, useCallback, useContext, useMemo, useState } from "react";
import AskPanel from "@/components/mt/AskPanel";
import PersistentActions from "@/components/mt/PersistentActions";
import { usePublishedAnswers } from "@/hooks/usePublishedAnswers";
import { MT } from "@/lib/mt";

const AskContext = createContext({ openAsk: () => {} });

export function useAsk() {
  return useContext(AskContext);
}

export function AskProvider({ children }) {
  const [open, setOpen] = useState(false);
  const { answers } = usePublishedAnswers();

  const openAsk = useCallback(() => setOpen(true), []);
  const closeAsk = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ openAsk, closeAsk }), [openAsk, closeAsk]);

  const extraAnswers = useMemo(
    () =>
      answers.map((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        keywords: String(item.keywords || "")
          .split(",")
          .map((word) => word.trim().toLowerCase())
          .filter(Boolean),
        source: {
          label: item.source_label || MT.sources.home.label,
          url: item.source_url || MT.sources.home.url,
        },
      })),
    [answers]
  );

  return (
    <AskContext.Provider value={value}>
      {children}
      <PersistentActions onAsk={openAsk} />
      <AskPanel open={open} onClose={closeAsk} extraAnswers={extraAnswers} />
    </AskContext.Provider>
  );
}
