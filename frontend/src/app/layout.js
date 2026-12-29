import "./globals.css";
import Chatbot from "@/components/Chatbot";
import Footer from "@/components/Footer";
import AccessibilityToolbar from "@/components/AccessibilityToolbar";

export const metadata = {
  title: "Rentmaaland Bolga | Upper East & North East Properties",
  description:
    "Rentmaaland Bolga — trusted homes, rentals, commercial spaces, and land across the Upper East and North East Regions of Ghana.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div id="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
        <Footer />
        <AccessibilityToolbar />
        <Chatbot />
      </body>
    </html>
  );
}
