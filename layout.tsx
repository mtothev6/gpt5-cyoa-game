export const metadata = {
  title: "GPT-5 CYOA",
  description: "Choose Your Own Adventure powered by GPT-5"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{fontFamily: 'ui-sans-serif, system-ui', margin: 0}}>{children}</body>
    </html>
  );
}
