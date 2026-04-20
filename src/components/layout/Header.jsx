"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { designConfig } from "@/config/design-config";
import TopBar from "./TopBar";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserData } from "@/redux/slices/userSlice";
import { fetchCart } from "@/redux/slices/cartSlice";
import { axiosInstance } from "@/utils/axiosInstance";
import {
  ChevronDown,
  CircleUser,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import SearchBar from "./SearchBar";
import Cookies from "js-cookie";
import Categories from "../sections/Categories";
import CategoryDropDown from "./CategoryDropDown";
import { usePathname } from "next/navigation";

/**
 * Header Component with TopBar
 *
 * Two-layer header:
 * 1. TopBar - Welcome text, quick links, support info
 * 2. Navigation - Logo, Home, All Products, Category (dropdown), Brands (dropdown), Search, Cart
 */

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [collections, setCollections] = useState([]);

  const [categories, setCategories] = useState([]);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [navTop, setNavTop] = useState(0);
  const [active, setActive] = useState(false);
  const [topOffset, setTopOffset] = useState(32);
  const [showTopBar, setShowTopBar] = useState(true);
  const [notice, setNotice] = useState(null);
  const pathname = usePathname();
  const [selectedCollection, setSelectedCollection] = useState(null);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const cart = useSelector((state) => state.cart.cart);

  // Handle both nested (summary.total_items) and flat (total_items) structure
  const cartItemsCount = cart?.summary?.total_items || cart?.total_items || 0;

  useEffect(() => {
    // Fetch user profile and cart data
    dispatch(fetchUserData());
    dispatch(fetchCart());

    // Fetch categories and brands
    fetchCollections();
    fetchCategories();
    fetchNotice();
  }, [dispatch]);

  // Handle scroll - nav scrolls with page until it reaches top, then sticks
  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY >= topOffset) {
        // Scrolled past topbar - stick nav to top
        setActive(true);
        setNavTop(0);
      } else {
        // Not scrolled past topbar - nav follows naturally (appears below topbar)
        setActive(false);
        setNavTop(topOffset - scrollY);
      }
    };

    // Run immediately to handle page reload with existing scroll position
    onScroll();

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [topOffset]);

  const fetchCollections = async () => {
    try {
      const response = await axiosInstance.get("/collections/");
      const collectionsData = response.data?.data || [];

      setCollections(collectionsData);
    } catch (error) {
      console.error("Error fetching collections:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axiosInstance.get("/categories/");
      const categoriesData = response.data?.data || [];

      setCategories(categoriesData);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchNotice = async () => {
    try {
      const response = await axiosInstance.get("/notice/");
      const noticeData = response.data?.data?.notice || [];

      setNotice(noticeData);
    } catch (error) {
      console.error("Error fetching notice:", error);
    }
  };

  const headerData = {
    navbar: {
      logo: {
        src: "/images/logo.png",
        alt: "Mianz Fashion",
      },
      menu: [
        { label: "HOME", href: "/" },
        {
          label: "ABOUT US",
          dropdown: [
            { label: "Our Story", href: "/about" },
            { label: "Our Team", href: "/team" },
          ],
        },
        { label: "TIPS & TRICKS", href: "/tips" },
        { label: "NEWS & UPDATES", href: "/news" },
        { label: "BECOME A DEALER", href: "/dealer" },
        { label: "CONTACT US", href: "/contact" },
      ],
      actions: {
        productDropdown: "OUR PRODUCTS",
        searchPlaceholder: "Search for Products",
        categoryFilter: "All Categories",
        icons: ["search", "refresh", "wishlist", "cart"],
      },
    },
  };

  const handleCloseTopBar = () => {
    setShowTopBar(false);
    setTopOffset(0.01); // Remove top offset when topbar is closed
  };

  return (
    <div
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {/* TopBar Section */}
      {showTopBar && <TopBar topbarData={notice} onClose={handleCloseTopBar} />}

      {/* Main Navigation */}
      <nav
        className={`
          fixed left-0 w-full z-50 group
          transition-[background] duration-300
          ${active ? "bg-white shadow-md" : "bg-[linear-gradient(to_bottom,var(--accent-black)_0%,transparent_85%)]"} py-4 px-6
        `}
        style={{ top: `${navTop}px` }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4 md:gap-8">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <h1
                className={`text-2xl md:text-3xl font-normal m-0 ${active ? "text-(--accent-main)" : "text-white"} transition-colors`}
              >
                MianzFashion
              </h1>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center justify-center gap-8 flex-1">
              {/* Home Link */}
              <Link
                href="/"
                className={`text-base font-normal ${active ? "text-(--accent-main)" : "text-white"} ${pathname === "/" ? `border-b-2 ${active ? "border-(--accent-main)" : "border-white"}` : "border-none"} transition-colors no-underline`}
              >
                Home
              </Link>

              {/* All Products Link */}
              <Link
                href="/products"
                className={`text-base font-normal ${active ? "text-(--accent-main)" : "text-white"} ${pathname === "/products" ? `border-b-2 ${active ? "border-(--accent-main)" : "border-white"}` : "border-none"}  transition-colors no-underline`}
              >
                All Products
              </Link>

              {collections.length > 0 &&
                collections?.map((collection) => (
                  <button
                    key={collection.id}
                    onClick={() => {
                      setSelectedCollection(collection);
                    }}
                    className={`text-base font-normal ${active ? "text-(--accent-main)" : "text-white"}  transition-colors bg-transparent ${collection.id === selectedCollection?.id ? "border-b-2 border-(--accent-main)" : "border-none"} cursor-pointer flex items-center gap-1`}
                  >
                    {collection.name}
                  </button>
                ))}

              <Link
                href="/contact"
                className={`text-base font-normal ${active ? "text-(--accent-main)" : "text-white"} ${pathname === "/contact" ? `border-b-2 ${active ? "border-(--accent-main)" : "border-white"}` : "border-none"}  transition-colors no-underline`}
              >
                Contact Us
              </Link>
            </div>

            {/* Search Bar & Action Icons */}
            <div className="flex items-center gap-4 md:gap-6">
              <div
                onClick={() => setShowSearchBar(!showSearchBar)}
                className={`${active ? "text-(--accent-main)" : "text-white"} transition-colors relative cursor-pointer`}
              >
                {showSearchBar ? <X size={24} /> : <Search size={24} />}
              </div>

              <Link
                href="/cart"
                className={`${active ? "text-(--accent-main)" : "text-white"} transition-colors relative`}
              >
                <ShoppingCart size={24} />
                <span
                  className={`absolute -top-2 -right-2 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center border-2 ${active ? "text-(--accent-main)" : "text-white border-white"} group-hover:text-(--accent-main) group-hover:border-black transition-colors`}
                >
                  {cartItemsCount}
                </span>
              </Link>

              {user ? (
                <div className="relative group/child hidden md:block">
                  <button
                    className={`text-xs ${active ? "text-(--accent-main)" : "text-white"} transition-colors no-underline flex items-center gap-1 focus:outline-none`}
                  >
                    <User className="mr-2" size={24} />
                    <svg
                      className="w-3 h-3 ml-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  <div className="absolute left-0 min-w-[120px] bg-white text-gray-600 rounded shadow-lg z-500 opacity-0 group-hover/child:opacity-100 group-hover/child:visible invisible transition-opacity">
                    <Link
                      href="/my-account"
                      className="block px-4 py-2 text-sm hover:bg-gray-100 no-underline"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={() => {
                        console.log("Logging out...");
                        Cookies.remove("user_token");
                        window.location.reload();
                      }}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`text-xs ${active ? "text-(--accent-main)" : "text-white"} transition-colors no-underline hidden md:block`}
                >
                  <User className="mr-2" size={24} />
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`md:hidden ${active ? "text-(--accent-main)" : "text-white"} transition-colors relative cursor-pointer`}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div
            className={`md:hidden fixed top-0 ${isMenuOpen ? "w-full" : "w-0"} overflow-clip transition-all ease-in-out duration-300 left-0 h-full bg-(--accent-main) border-t border-gray-300 flex flex-col gap-4`}
          >
            <div className="flex gap-4 items-center justify-between border-b border-gray-300 bg-white py-4 px-3">
              {/* My Account logic */}
              <div className="flex items-center gap-2 text-gray-600">
                <CircleUser className="" size={18} />
                {user ? (
                  <Link
                    href="/my-account"
                    className="hover:text-gray-800 transition-colors no-underline text-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="hover:text-gray-800 transition-colors no-underline text-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                )}
              </div>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                }}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <ul className="px-4 text-lg flex flex-col pb-4">
              <li className="border-b border-gray-200 py-3">
                <Link
                  href="/"
                  className=" font-medium text-(--accent-gold) hover:text-orange-600 no-underline"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>
              </li>

              <li className="border-b border-gray-200 py-3">
                <Link
                  href="/products"
                  className=" font-medium text-(--accent-gold) hover:text-orange-600 no-underline whitespace-nowrap"
                  onClick={() => setIsMenuOpen(false)}
                >
                  All Products
                </Link>
              </li>

              {collections.length > 0 &&
                collections?.map((collection, idx) => (
                  <li className="" key={collection?.id}>
                    <button
                      onClick={() => {
                        if (selectedCollection?.id === collection?.id) {
                          setSelectedCollection(null);
                        } else {
                          setSelectedCollection(collection);
                        }
                      }}
                      className="w-full border-b border-gray-200 py-3 font-medium text-(--accent-gold) hover:text-orange-600 bg-transparent cursor-pointer text-left flex items-center justify-between gap-1 whitespace-nowrap"
                    >
                      {collection.name}
                      <ChevronDown size={16} />
                    </button>

                    {selectedCollection?.id === collection?.id && (
                      <CategoryDropDown
                        selectedCollection={selectedCollection}
                        categories={categories}
                        onSidebarClose={() => setIsMenuOpen(false)}  
                      />
                    )}
                  </li>
                ))}

              <li className="border-b border-gray-200 py-3">
                <Link
                  href="#"
                  className=" font-medium text-white hover:text-gray-300 no-underline whitespace-nowrap"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Contact Us
                </Link>
              </li>

              <li className=" py-3">
                <Link
                  href="#"
                  className=" font-medium text-white hover:text-gray-300 no-underline whitespace-nowrap"
                  onClick={() => setIsMenuOpen(false)}
                >
                  About Us
                </Link>
              </li>

              {user && (
                <li className="border-t border-gray-200 py-3">
                  <button
                    onClick={() => {
                      Cookies.remove("user_token");
                      window.location.reload();
                    }}
                    className="font-medium text-white hover:text-gray-300"
                  >
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        {showSearchBar && (
          <div className="absolute -bottom-[59px] left-1/2 transform -translate-x-1/2 shadow-lg ">
            <SearchBar />
          </div>
        )}

        {selectedCollection !== null && (
          <div
            onMouseLeave={() => setSelectedCollection(null)}
            className={`hidden md:block fixed top-0 left-0 w-full py-2 bg-white border-t border-gray-200 z-20`}
            style={{ top: `${navTop + 68}px` }}
          >
            <div className="max-w-7xl mx-auto">
              <CategoryDropDown
                selectedCollection={selectedCollection}
                categories={categories}
              />
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Header;
