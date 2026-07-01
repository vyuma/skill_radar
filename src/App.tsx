import { Route, Routes, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import Home from "./pages/Home";
import Onboarding from "./pages/Onboarding";
import Radar from "./pages/Radar";
import Quests from "./pages/Quests";
import Encounters from "./pages/Encounters";

// Bottom nav is hidden on the landing + onboarding flow.
const NAV_ROUTES = ["/radar", "/quests", "/encounters"];

export default function App() {
  const { pathname } = useLocation();
  const showNav = NAV_ROUTES.includes(pathname);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/radar" element={<Radar />} />
        <Route path="/quests" element={<Quests />} />
        <Route path="/encounters" element={<Encounters />} />
      </Routes>
      {showNav && <BottomNav />}
    </>
  );
}
