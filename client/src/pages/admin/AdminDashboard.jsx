import { useEffect, useState } from "react";

import {
  getAdminUsers,
  getAdminListings,
} from "../../api/adminApi";

import ListingsTable from "../../components/admin/ListingsTable";
import UsersTable from "../../components/admin/UsersTable";
import AdminSupportRatings from "../../components/admin/AdminSupportRatings";

import MainLayout from "../../layouts/MainLayout";

import AdminSettings from "./AdminSettings";
import AdminChats from "./AdminChats";
import AdminSiteSettings from "./AdminSiteSettings";
import AdminCategories from "./AdminCategories";
import AdminTechnicalSettings from "./AdminTechnicalSettings";

import { Helmet } from "react-helmet-async";

export default function AdminDashboard() {
  const [tab, setTab] = useState("listings");
  const [statusTab, setStatusTab] = useState("pending");

  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const usersRes = await getAdminUsers();
      const listingsRes = await getAdminListings();

      setUsers(usersRes.data);
      setListings(listingsRes.data);
    } catch (error) {
      console.error(
        "Ошибка загрузки данных админ-панели:",
        error
      );
    }
  };

  const filteredListings = listings.filter((l) => {
    if (statusTab === "all") {
      return true;
    }

    return l.status === statusTab;
  });

  return (
    <MainLayout>
      <Helmet>
        <title>
          Панель администратора | BB доска объявлений
        </title>

        <meta
          name="description"
          content="Панель администратора"
        />
      </Helmet>

      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">

        {/* =====================================================
            TOP NAV
        ===================================================== */}

        <div className="grid grid-cols-2 md:flex gap-3 mb-6">

          {/* Объявления */}

          <button
            onClick={() => setTab("listings")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "listings"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Объявления
          </button>

          {/* Пользователи */}

          <button
            onClick={() => setTab("users")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "users"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Пользователи
          </button>

          {/* Чаты */}

          <button
            onClick={() => setTab("chats")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "chats"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Чаты
          </button>

          {/* Поддержка */}

          <button
            onClick={() => setTab("support")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "support"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Поддержка
          </button>

          {/* Категории */}

          <button
            onClick={() => setTab("categories")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "categories"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Категории
          </button>

          {/* Настройки */}

          <button
            onClick={() => setTab("settings")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "settings"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Настройки
          </button>

          {/* Настройки сайта */}

          <button
            onClick={() => setTab("siteSettings")}
            className={`
              px-4
              py-3
              rounded-xl
              font-medium
              transition
              ${
                tab === "siteSettings"
                  ? "bg-blue-600 text-white"
                  : "bg-white border hover:bg-gray-50"
              }
            `}
          >
            Настройки сайта
          </button>
          {/* Технические настройки */}

<button
  onClick={() => setTab("technicalSettings")}
  className={`
    px-4
    py-3
    rounded-xl
    font-medium
    transition
    ${
      tab === "technicalSettings"
        ? "bg-blue-600 text-white"
        : "bg-white border hover:bg-gray-50"
    }
  `}
>
  Технические настройки
</button>
        </div>

        {/* =====================================================
            LISTINGS
        ===================================================== */}

        {tab === "listings" && (
          <>
            {/* STATUS FILTER */}

            <div className="grid grid-cols-2 md:flex gap-3 mb-6">

              <button
                onClick={() =>
                  setStatusTab("pending")
                }
                className={`
                  px-3
                  py-2
                  rounded-xl
                  transition
                  ${
                    statusTab === "pending"
                      ? "bg-yellow-500 text-white"
                      : "bg-white hover:bg-gray-50"
                  }
                `}
              >
                На модерации
              </button>

              <button
                onClick={() =>
                  setStatusTab("approved")
                }
                className={`
                  px-3
                  py-2
                  rounded-xl
                  transition
                  ${
                    statusTab === "approved"
                      ? "bg-green-600 text-white"
                      : "bg-white hover:bg-gray-50"
                  }
                `}
              >
                Одобренные
              </button>

              <button
                onClick={() =>
                  setStatusTab("rejected")
                }
                className={`
                  px-3
                  py-2
                  rounded-xl
                  transition
                  ${
                    statusTab === "rejected"
                      ? "bg-red-600 text-white"
                      : "bg-white hover:bg-gray-50"
                  }
                `}
              >
                Отклонённые
              </button>

              <button
                onClick={() =>
                  setStatusTab("all")
                }
                className="
                  px-3
                  py-2
                  rounded-xl
                  bg-gray-100
                  hover:bg-gray-200
                  transition
                "
              >
                Все
              </button>
            </div>

            {/* TABLE */}

            <ListingsTable
              listings={filteredListings}
              reload={loadData}
            />
          </>
        )}

        {/* =====================================================
            USERS
        ===================================================== */}

        {tab === "users" && (
          <UsersTable
            users={users}
            setUsers={setUsers}
            reload={loadData}
          />
        )}

        {/* =====================================================
            CHATS
        ===================================================== */}

        {tab === "chats" && (
          <AdminChats />
        )}

        {/* =====================================================
            SUPPORT RATINGS
        ===================================================== */}

        {tab === "support" && (
          <AdminSupportRatings />
        )}

        {/* =====================================================
            CATEGORIES
        ===================================================== */}

        {tab === "categories" && (
          <AdminCategories />
        )}

        {/* =====================================================
            SETTINGS
        ===================================================== */}

        {tab === "settings" && (
          <AdminSettings />
        )}

        {/* =====================================================
            SITE SETTINGS
        ===================================================== */}

        {tab === "siteSettings" && (
          <AdminSiteSettings />
        )}

        {/* TECHNICAL SETTINGS */}

{tab === "technicalSettings" && (
  <AdminTechnicalSettings />
)}
      </div>
    </MainLayout>
  );
}