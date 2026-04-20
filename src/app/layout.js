import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ReduxProvider from "@/components/layout/ReduxProvider";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Mianz Fashion - Trendy Clothing for Men, Women & Kids",
  description:
    "Discover modern fashion for men, women, and kids at Mianz Fashion. Shop jackets, t-shirts, pants, and everyday essentials with secure checkout and fast delivery.",
  keywords:
    "Mianz Fashion, online fashion store, men's clothing, women's clothing, kids clothing, jackets, t-shirts, pants, ecommerce fashion",
  authors: [{ name: "Mianz Fashion" }],
  openGraph: {
    title: "Mianz Fashion - Trendy Clothing for Men, Women & Kids",
    description:
      "Shop stylish clothing collections for men, women, and kids at Mianz Fashion.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>
        <Header />
        {children}
        <Footer />
        </ReduxProvider>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </body>
    </html>
  );
}
