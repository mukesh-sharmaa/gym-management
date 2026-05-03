import "./globals.css";
import ToastProvider from "@/components/ToastProvider";

export const metadata = {
  title: "Gym Buddy",
  description: "Gym Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
