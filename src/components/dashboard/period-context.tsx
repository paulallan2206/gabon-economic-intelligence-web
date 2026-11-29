import { createContext, useContext, useState, type ReactNode } from "react";
interface PeriodContextValue {
  start: number;
  end: number;
  setPeriod: (start: number, end: number) => void;
}
const PeriodContext = createContext<PeriodContextValue>({
  start: 2000,
  end: 2025,
  setPeriod: () => {},
});
export function PeriodProvider({ children }: { children: ReactNode }) {
  const [period, setPeriodState] = useState({ start: 2000, end: 2025 });
  return (
    <PeriodContext.Provider
      value={{ ...period, setPeriod: (start, end) => setPeriodState({ start, end }) }}
    >
      {children}
    </PeriodContext.Provider>
  );
}
export const usePeriod = () => useContext(PeriodContext);
