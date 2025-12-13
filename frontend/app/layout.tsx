import './globals.css'

export const metadata = {
  title: 'Soccer Assess',
  description: 'Youth soccer assessment app'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900">
        {children}
      </body>
    </html>
  )
}