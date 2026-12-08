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
const ClubPage = lazy(() => import("../pages/Club/ClubPage"));


const MessagesPage = lazy(() => import("../pages/messages/MessagesPage"));

const PersonalData = lazy(() => import("../pages/PersonalData"));
const Privacy = lazy(() => import("../pages/Privacy"));
const Terms = lazy(() => import("../pages/Terms"));
const Offer = lazy(() => import("../pages/Offer"));
const Rules = lazy(() => import("../pages/Rules"));
const Copyright = lazy(() => import("../pages/Copyright"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Sitemap = lazy(() => import("../pages/Sitemap"));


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


function FeaturePage({ title, description }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
        ✨
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#071735] sm:text-4xl">
        {title}
      </h1>

      <p className="mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
        {description}
      </p>

      <span className="mt-7 rounded-full bg-blue-50 px-5 py-2 text-sm font-semibold text-blue-700">
        Скоро на ZEO
      </span>
    </div>
  );
}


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
        <Route path="/sitemap" element={<Sitemap />} />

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

        
{/* Новые разделы ZEO */}

<Route path="/club" element={<ClubPage />} />

<Route
  path="/trust"
  element={
    <FeaturePage
      title="Доверие ZEO"
      description="Репутация пользователей, отзывы и инструменты безопасной торговли."
    />
  }
/>

<Route
  path="/radar"
  element={
    <FeaturePage
      title="Радар ZEO"
      description="Следите за интересными объявлениями и находите предложения, которые легко пропустить."
    />
  }
/>

<Route
  path="/find"
  element={
    <FeaturePage
      title="Находка ZEO"
      description="Интересные предложения и товары, которые заслуживают вашего внимания."
    />
  }
/>

<Route
  path="/price-drop"
  element={
    <FeaturePage
      title="Ценопад ZEO"
      description="Отслеживайте снижение цен и находите выгодные предложения."
    />
  }
/>
  

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
