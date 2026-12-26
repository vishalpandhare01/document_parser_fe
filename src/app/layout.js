import "./globals.css";

export const metadata = {
  title: "DocuMind AI — PDF Chatbot",
  description: "Upload PDFs and chat with your documents powered by FastAPI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
