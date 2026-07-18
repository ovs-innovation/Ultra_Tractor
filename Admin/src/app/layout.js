import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "Ultra Tractor | Admin Dashboard Console",
  description: "Enterprise content management dashboard, lead routing controls, brand indexing, and agricultural analytics for Ultra Tractor.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-bg-custom text-text-primary">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
