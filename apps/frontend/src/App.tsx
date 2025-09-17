import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import EventsPage from "./pages/EventsPage";
import SpeakersPage from "./pages/SpeakersPage";
import LayoutsPage from "./pages/LayoutsPage";
import RegistrationsPage from "./pages/RegistrationsPage";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/speakers" element={<SpeakersPage />} />
          <Route path="/layouts" element={<LayoutsPage />} />
          <Route path="/registrations" element={<RegistrationsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
