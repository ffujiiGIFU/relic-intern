import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/toast";
import Home from "@/pages/Home";
import Check from "@/pages/Check";
import Result from "@/pages/Result";
import WorkplaceDetail from "@/pages/WorkplaceDetail";
import Trial from "@/pages/Trial";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="mx-auto min-h-dvh max-w-md md:max-w-3xl">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<Check />} />
        <Route path="/result" element={<Result />} />
        <Route path="/workplaces/:id" element={<WorkplaceDetail />} />
        <Route path="/trial/:workplaceId" element={<Trial />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Toaster />
    </div>
  );
}
