import "./globals.css";

export const metadata = {
  title: "Question Board",
  description: "Асуулт, хариултын самбар",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
