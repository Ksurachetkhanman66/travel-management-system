import "./global.css";

export const metadata = {
  title: "Travel Management System",
  description: "Frontend demo using Next.js + TailwindCSS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
