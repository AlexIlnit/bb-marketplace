import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import AdminRoute from "./AdminRoute";

// 🔥 КРИТИЧЕСКИЙ ФИКС ДЛЯ СКОРОСТИ LCP:
// Главные страницы импортируем СИНХРОННО. Браузер отобразит их контент и картинки мгновенно!
import Home from "../pages/Home/Home";
// import Listing from "../pages/Listing/Listing";
const Listing = lazy(() =>  import("../pages/Listing/Listing"));

// 💤 ЛЕНИВЫЕ СТРАНИЦЫ (оставляем lazy, они не влияют на первую загрузку сайта):
const Login = lazy(() => import("../pages/Login/Login"));
const Register = lazy(() => import("../pages/Register/Register"));
const CreateListing = lazy(() => import("../pages/listings/CreateListing"));
const Profile = lazy(() => import("../pages/Profile/Profile"));
const Favorites = lazy(() => import("../pages/Favorites/Favorites"));
const UserProfile = lazy(() => import("../pages/UserProfile/UserProfile"));
const ForgotPassword = lazy(() => import("../pages/Auth/ForgotPassword"));


const MessagesPage = lazy(() => import("../pages/messages/MessagesPage"));

const PersonalData = lazy(() => import("../pages/PersonalData"));
const Privacy = lazy(() => import("../pages/Privacy"));
const Terms = lazy(() => import("../pages/Terms"));
const Offer = lazy(() => import("../pages/Offer"));
const Rules = lazy(() => import("../pages/Rules"));
const Copyright = lazy(() => import("../pages/Copyright"));
const NotFound = lazy(() => import("../pages/NotFound"));


const CategoryPage = lazy(() => import("../pages/category/CategoryPage"));
const SubCategoryPage = lazy(() => import("../pages/category/SubCategoryPage"));

// Админка (lazy — идеальное решение для тяжелых панелей управления)
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminListings = lazy(() => import("../pages/admin/AdminListings"));
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers"));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div
      className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin"
      aria-label="Загрузка"
    />
  </div>
);

export default function AppRouter() {
  return (
    // Заменим скучный Loading... на аккуратный визуальный индикатор (опционально)
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Прямой рендеринг без ожидания ленивых чанков */}
        <Route path="/" element={<Home />} />
        {/* SEO URL и старые ссылки без slug */}
<Route path="/listing/:id/:slug" element={<Listing />} />
<Route path="/listing/:id" element={<Listing />} />
        
        <Route path="/user/:id" element={<UserProfile />}/>

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

        <Route
          path="/create-listing"
          element={
            <ProtectedRoute>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
  path="/edit-listing/:id"
  element={
    <ProtectedRoute>
      <CreateListing />
    </ProtectedRoute>
  }
/>

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          }
        />

        
        <Route path="/privacy"  element={<Privacy />}/>
        <Route path="/terms"  element={<Terms />} />
        <Route path="/personal-data" element={<PersonalData />}/>
        <Route path="/offer" element={<Offer />}/>
        <Route path="/rules" element={<Rules />}/>
        <Route path="/copyright" element={<Copyright />}/>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/listings"
          element={
            <AdminRoute>
              <AdminListings />
            </AdminRoute>
          }
        />

        <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />

        <Route path="/category/:slug" element={<CategoryPage />}/>
        <Route path="/category/:slug/:subcategorySlug" element={<SubCategoryPage />}/>
        <Route path="/admin/users" element={ <AdminRoute> <AdminUsers /> </AdminRoute> } />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
