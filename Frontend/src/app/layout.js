import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { CompareProvider } from "../context/CompareContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata = {
  title: "Ultra Tractor | India's Trusted Tractor & Farm Equipment Marketplace",
  description: "Compare tractors, implements, and harvesters. Search authorized dealers, calculate EMIs, read news, and secure the best on-road price quotes for your farm.",
  keywords: "tractor, Mahindra, Swaraj, John Deere, farm equipment, rotavator, harvester, EMI calculator, agriculture India",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased text-text-primary bg-bg-custom min-h-screen flex flex-col justify-between">
        <AuthProvider>
          <CompareProvider>
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
          </CompareProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
