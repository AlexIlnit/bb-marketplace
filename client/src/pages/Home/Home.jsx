// import { useEffect, useState } from "react";
// import { lazy, Suspense } from "react";
// import { useNavigate } from "react-router-dom";

// import MainLayout from "../../layouts/MainLayout";
// import ListingCard from "../../components/listing/ListingCard";

// import { useListingStore } from "../../store/listingStore";

// import { useFavoriteStore } from "../../store/favoriteStore";
// import { Helmet } from "react-helmet-async";
// import {
//   Plus,
//   ShieldCheck,
//   MessageCircle,
//   MapPin,
//   ArrowRight,
//   Car,
//   Home as HomeIcon,
//   Smartphone,
//   BriefcaseBusiness,
//   PawPrint,
//   Shirt,
//   Sofa,
//   Wrench,
// } from "lucide-react";
// import { useCategoryStore } from "../../store/categoryStore";
// import { categoryImages } from "../../data/categoryImages";
// import { useSiteSettingsStore } from "../../store/siteSettingsStore";

// import SearchBox from "../../components/search/SearchBox";

// const CategoriesBar = lazy(() => import("../../components/categories/CategoriesBar"));
// const FilterSidebar = lazy(() => import("../../components/filters/FilterSidebar"));

// export default function Home() {
//   const [page, setPage] = useState(1);

//   const navigate = useNavigate();

//   const settings = useSiteSettingsStore(
//   (state) => state.settings
//   );

//   const siteName =
//   settings?.siteName?.trim() || "BB";

//   // =====================================================
//   // КАТЕГОРИИ
//   // =====================================================

//   const {
//     categories,
//     fetchCategories,
//   } = useCategoryStore();

//   useEffect(() => {
//     fetchCategories();
//   }, [fetchCategories]);

//   // Иконки стандартных категорий
//   const categoryIcons = {
//     avto: Car,
//     nedvizhimost: HomeIcon,
//     elektronika: Smartphone,
//     rabota: BriefcaseBusiness,
//     zhivotnye: PawPrint,
//     odezhda: Shirt,
//     "dom-i-sad": Sofa,
//     uslugi: Wrench,
//   };

//   // Цвета стандартных категорий
//   const categoryColors = {
//     avto: "bg-blue-50 text-blue-600",
//     nedvizhimost:
//       "bg-emerald-50 text-emerald-600",
//     elektronika:
//       "bg-violet-50 text-violet-600",
//     rabota:
//       "bg-amber-50 text-amber-600",
//     zhivotnye:
//       "bg-pink-50 text-pink-600",
//     odezhda:
//       "bg-rose-50 text-rose-600",
//     "dom-i-sad":
//       "bg-orange-50 text-orange-600",
//     uslugi:
//       "bg-cyan-50 text-cyan-600",
//   };

//   // Описания стандартных категорий
//   const categoryDescriptions = {
//     avto:
//       "Машины, запчасти и аксессуары",

//     nedvizhimost:
//       "Квартиры, дома и участки, нежилое",

//     elektronika:
//       "Телефоны, техника и гаджеты",

//     rabota:
//       "Вакансии и предложения, подработка",

//     zhivotnye:
//       "Питомцы и всё для них, питание, уход",

//     odezhda:
//       "Одежда, обувь и аксессуары",

//     "dom-i-sad":
//       "Мебель, бытовая техника, ремонт и дача",

//     uslugi:
//       "Помощь специалистов рядом",
//     "v-dar":
//       "Всё, что вы готовы отдать в дар",
//   };

//   // =====================================================
//   // ДИНАМИЧЕСКИЕ ГЛАВНЫЕ КАТЕГОРИИ
//   // =====================================================

//   const featuredCategories = categories
//     .filter((category) => !category.parent)
//     .map((category) => {
//       const Icon =
//         categoryIcons[category.slug] || Sofa;

//       return {
//         ...category,

//         title: category.name,

//         description:
//           categoryDescriptions[category.slug] ||
//           "Товары и услуги в этом разделе",

//         icon: Icon,

//         image:
//           category.image ||
//           categoryImages[category.slug] ||
//           null,

//         color:
//           categoryColors[category.slug] ||
//           "bg-slate-50 text-slate-600",
//       };
//     });

//   // =====================================================
//   // ОБЪЯВЛЕНИЯ
//   // =====================================================

//   const {
//     listings,
//     fetchListings,
//     clearCategory,
//     search,
//     category,
//     priceFrom,
//     priceTo,
//     condition,
//     sellerType,
//     city,
//     totalPages,
//   } = useListingStore();

//  useEffect(() => {
//   clearCategory();
// }, [clearCategory]);

// useEffect(() => {
//   fetchListings(page, {
//     category: "",
//   });
// }, [
//   page,
//   search,
//   city,
//   priceFrom,
//   priceTo,
//   condition,
//   sellerType,
//   fetchListings,
// ]);


    
// return (
//   <MainLayout>
    

// <Helmet>
//   <title>
//     {`Главная | ${siteName} доска объявлений`}
//   </title>

//   <meta
//     name="description"
//     content={`Покупайте и продавайте товары быстро и безопасно. Объявления, авто, недвижимость и услуги на ${siteName}.`}
//   />
// </Helmet>
// <div className="w-full max-w-full min-w-0 overflow-x-hidden">
//     <div className="
//   relative
//   overflow-hidden
//   rounded-3xl
//   mt-3
//   mb-3
//   bg-linear-to-br
//   from-slate-900
//   via-blue-900
//   to-indigo-900
//   px-6
//   py-8
//   lg:px-10
//   lg:py-10
//   text-white
//   animate-fade-up
// ">


//   <div className="
//     absolute
// -top-24
// -right-24
// w-80
// h-80
// bg-blue-400/20
// rounded-full
// blur-3xl
// animate-float-slow
//   "/>


//   <div className="
//    absolute
// -bottom-20
// left-20
// w-64
// h-64
// bg-yellow-400/20
// rounded-full
// blur-3xl
// animate-float-reverse
//   "/>


//   <div className="
//     relative
//     z-10
//     flex
//     flex-col
//     lg:flex-row
//     items-center
//     justify-between
//     gap-6
//   ">


//     <div className="max-w-2xl animate-slide-left">


//       <h1 className="
//         text-3xl
//         md:text-5xl
//         font-extrabold
//         leading-tight
//       ">
//         Покупайте и продавайте
//         <span className="
//           block
//           text-yellow-400
//         ">
//           всё рядом с вами
//         </span>
//       </h1>


//       <p className="
//         mt-3
//         text-slate-200
//         text-base
//         md:text-lg
//       ">
//         Тысячи объявлений.
//         Безопасные сделки.
//         Общение напрямую с продавцами.
//       </p>
// {/* <SearchBox /> */}

//       {/* мини преимущества */}

//       <div className="
//         flex
//         flex-wrap
//         gap-3
//         mt-5
//       ">


//         <div className="
//           bg-white/10
// backdrop-blur
// rounded-xl
// px-4
// py-2
// text-sm
// animate-chip
//         ">
//           ⚡ Быстрые покупки
//         </div>


//         <div className="
//           bg-white/10
//           backdrop-blur
//           rounded-xl
//           px-4
//           py-2
//           text-sm
//           animate-chip-delay
//         ">
//           🔒 Надёжные сделки
//         </div>


//         <div className="
//           bg-white/10
//           backdrop-blur
//           rounded-xl
//           px-4
//           py-2
//           text-sm
//           animate-chip-delay2
//         ">
//           📍 Ваш город
//         </div>


//       </div>


//     </div>



//     {/* правая часть */}

//     <div className="
//       hidden
// lg:flex
// w-64
// h-40
// rounded-3xl
// bg-white/10
// backdrop-blur
// items-center
// justify-center
// text-7xl
// animate-bounce-soft
// hover:scale-110
// transition
// duration-500
//     ">
//       🛒
//     </div>


//   </div>


// </div>



   

//    {/* Популярные категории */}

// <section className="mt-6">

//   <div className="flex items-end justify-between mb-4 px-1">
//     <div>
//       <span className="text-sm font-semibold text-blue-600">
//         ПОПУЛЯРНОЕ
//       </span>

//       <h2
//         className="
//           mt-1
//           text-2xl
//           md:text-3xl
//           font-bold
//           text-slate-800
//         "
//       >
//         Что ищут сегодня
//       </h2>
//     </div>
//   </div>

//   <div
//     className="
//       grid
//       grid-cols-2
//       sm:grid-cols-4
//       gap-3
//       lg:gap-4
//     "
//   >
//     {featuredCategories.map((item) => {
//       const Icon = item.icon;

//       return (
//         <button
//           key={item.title}
//           onClick={() => navigate(`/category/${item.slug}`)}
//           type="button"
//           className="
//             group
//             overflow-hidden
//             rounded-2xl
//             border
//             border-slate-100
//             bg-white
//             text-left
//             shadow-sm
//             transition-all
//             duration-300
//             hover:-translate-y-1
//             hover:shadow-lg
//           "
//         >
//           {/* ФОТО */}

//           <div
//             className="
//               relative
//               h-36
//               w-full
//               overflow-hidden
//               bg-slate-100
//             "
//           >
//             {item.image ? (
//               <img
//                 src={item.image}
//                 alt={item.title}
//                 loading="lazy"
//                 decoding="async"
//                 className="
//                   absolute
//                   inset-0
//                   block
//                   h-full
//                   w-full
//                   max-w-none
//                   object-cover
//                   object-center
//                   transition-transform
//                   duration-500
//                   group-hover:scale-110
//                 "
//               />
//             ) : (
//               <div
//                 className="
//                   absolute
//                   inset-0
//                   flex
//                   items-center
//                   justify-center
//                   bg-linear-to-br
//                   from-slate-200
//                   to-slate-300
//                 "
//               >
//                 <Icon
//                   size={54}
//                   className="text-slate-500"
//                 />
//               </div>
//             )}

//             {/* Затемнение фотографии */}

//             <div
//               className="
//                 absolute
//                 inset-0
//                 bg-linear-to-t
//                 from-black/45
//                 via-black/5
//                 to-transparent
//                 pointer-events-none
//               "
//             />

//             {/* Иконка категории */}

//             <div
//               className={`
//                 absolute
//                 bottom-3
//                 left-3
//                 flex
//                 h-10
//                 w-10
//                 items-center
//                 justify-center
//                 rounded-xl
//                 ${item.color}
//                 shadow-lg
//                 ring-2
//                 ring-white/80
//                 transition-transform
//                 duration-300
//                 group-hover:scale-110
//               `}
//             >
//               <Icon size={20} />
//             </div>

//             {/* Стрелка */}

//             <div
//               className="
//                 absolute
//                 right-3
//                 top-3
//                 flex
//                 h-9
//                 w-9
//                 items-center
//                 justify-center
//                 rounded-xl
//                 bg-white/15
//                 text-white
//                 backdrop-blur-md
//                 transition-all
//                 duration-300
//                 group-hover:bg-white/25
//               "
//             >
//               <ArrowRight
//                 size={17}
//                 className="
//                   transition-transform
//                   duration-300
//                   group-hover:translate-x-1
//                 "
//               />
//             </div>
//           </div>

//           {/* ТЕКСТ */}

//           <div className="p-4">
//             <h3
//               className="
//                 font-bold
//                 text-slate-800
//                 transition-colors
//                 group-hover:text-blue-600
//               "
//             >
//               {item.title}
//             </h3>

//             <p
//               className="
//                 mt-1
//                 text-xs
//                 leading-5
//                 text-slate-500
//               "
//             >
//               {item.description}
//             </p>
//           </div>
//         </button>
//       );
//     })}
//   </div>

// </section>
// {/* Продавайте на BB */}

// <section className="
//   mt-6
//   relative
//   overflow-hidden
//   rounded-3xl
//   bg-linear-to-r
//   from-blue-600
//   via-indigo-600
//   to-violet-600
//   p-6
//   md:p-8
//   text-white
// ">

//   {/* декоративные круги */}

//   <div className="
//     absolute
//     -right-20
//     -top-20
//     w-64
//     h-64
//     rounded-full
//     bg-white/10
//     blur-2xl
//   "/>

//   <div className="
//     absolute
//     -left-16
//     -bottom-24
//     w-56
//     h-56
//     rounded-full
//     bg-blue-300/20
//     blur-2xl
//   "/>


//   <div className="
//     relative
//     z-10
//     flex
//     flex-col
//     md:flex-row
//     items-start
//     md:items-center
//     justify-between
//     gap-6
//   ">

//     <div>

//       <div className="
//         inline-flex
//         items-center
//         gap-2
//         rounded-full
//         bg-white/15
//         px-3
//         py-1
//         text-xs
//         font-semibold
//         backdrop-blur
//       ">
//         <Plus size={14} />
//         Для продавцов
//       </div>


//       <h2 className="
//         mt-3
//         text-2xl
//         md:text-3xl
//         font-extrabold
//       ">
//         Есть что продать?
//       </h2>


//       <p className="
//         mt-2
//         max-w-xl
//         text-sm
//         md:text-base
//         text-blue-100
//       ">
//         Разместите объявление на {siteName} и найдите покупателя
//         рядом с вами.
//       </p>

//     </div>


//     <button
//       type="button"
//       onClick={() => navigate("/create-listing")}
//       className="
//         shrink-0
//         inline-flex
//         items-center
//         justify-center
//         gap-2
//         rounded-xl
//         bg-white
//         px-5
//         py-3
//         font-bold
//         text-blue-600
//         shadow-lg
//         hover:bg-blue-50
//         hover:scale-105
//         transition
//       "
//     >
//       Разместить объявление
//       <ArrowRight size={18} />
//     </button>

//   </div>

// </section>
//  <Suspense fallback={<div>Загрузка...</div>}>
//       <CategoriesBar />
//     </Suspense>

//     <div className="
//       bg-slate-50
//       rounded-3xl
//       p-3
//       lg:p-2
//     ">


//       <div className="flex flex-col lg:flex-row gap-8">


//         <div className="hidden lg:block lg:w-1/4">
//           <FilterSidebar />
//         </div>


//         <section id="fresh-listings"  className="w-full">


//           <h2 className="
//             text-3xl
//             font-bold
//             mb-8
//             mt-5
//             text-slate-800
//           ">
//             🔥 Свежие объявления
//           </h2>



//           <div className="lg:hidden mb-6">
//             <FilterSidebar />
//           </div>



//           <div className="
//             grid
//             grid-cols-1
//             sm:grid-cols-2
//             md:grid-cols-3
//             xl:grid-cols-4
//             gap-5
//           ">

//             {listings.map((listing,index)=>(
//               <ListingCard
//                 key={listing._id}
//                 listing={listing}
//                 priority={index===0}
//               />
//             ))}

//           </div>



//           {totalPages > 1 && (
//             <div className="flex justify-center gap-2 mt-10">

//               {[...Array(totalPages)].map((_,index)=>(
//                 <button
//                   key={index}
//                   onClick={()=>setPage(index+1)}
//                   className={`
//                     px-4
//                     py-2
//                     rounded-xl
//                     border
//                     transition
//                     ${
//                       page===index+1
//                       ?
//                       "bg-blue-600 text-white shadow-lg"
//                       :
//                       "bg-white hover:bg-gray-100"
//                     }
//                   `}
//                 >
//                   {index+1}
//                 </button>
//               ))}

//             </div>
//           )}


//         </section>

//       </div>

//     </div>

// </div>
//   </MainLayout>
// );
// }

import { useEffect, useState } from "react";
import { lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import ListingCard from "../../components/listing/ListingCard";

import { useListingStore } from "../../store/listingStore";

import { Helmet } from "react-helmet-async";
import {
  Plus,
  ShieldCheck,
  MessageCircle,
  MapPin,
  ArrowRight,
  Car,
  Home as HomeIcon,
  Smartphone,
  BriefcaseBusiness,
  PawPrint,
  Shirt,
  Sofa,
  Wrench,
} from "lucide-react";
import { useCategoryStore } from "../../store/categoryStore";
import { categoryImages } from "../../data/categoryImages";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { getListings } from "../../api/listingApi";


const CategoriesBar = lazy(() => import("../../components/categories/CategoriesBar"));
const FilterSidebar = lazy(() => import("../../components/filters/FilterSidebar"));

export default function Home() {
  const [page, setPage] = useState(1);

  const [recentListings, setRecentListings] = useState([]);

const [recommendedListings, setRecommendedListings] = useState([]);
const [recommendationsLoading, setRecommendationsLoading] = useState(false);

useEffect(() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("bb_recently_viewed") || "[]"
    );

    setRecentListings(Array.isArray(saved) ? saved.slice(0, 5) : []);
  } catch {
    setRecentListings([]);
  }
}, []);

// =====================================================
// РЕКОМЕНДАЦИИ ПО ИСТОРИИ ПРОСМОТРОВ
// =====================================================

useEffect(() => {
  let cancelled = false;

  const loadRecommendations = async () => {
    if (!recentListings.length) {
      setRecommendedListings([]);
      return;
    }

    // Получаем категории просмотренных объявлений
    const categorySlugs = [
      ...new Set(
        recentListings
          .map((listing) => {
            const category = listing.category;

            if (typeof category === "string") {
              return listing.categorySlug || category;
            }

            return (
              category?.slug ||
              listing.categorySlug ||
              listing.category?.parent?.slug ||
              null
            );
          })
          .filter(Boolean)
      ),
    ].slice(0, 3);

    if (!categorySlugs.length) {
      setRecommendedListings([]);
      return;
    }

    // Исключаем уже просмотренные объявления
    const viewedIds = new Set(
      recentListings.map((listing) => String(listing._id))
    );

    setRecommendationsLoading(true);

    try {
      const responses = await Promise.all(
        categorySlugs.map((slug) =>
          getListings({ category: slug })
        )
      );

      if (cancelled) return;

      const recommendations = responses
        .flatMap((response) => {
          const data = response.data;

          if (Array.isArray(data)) return data;

          return data?.listings || data?.items || [];
        })
        .filter(
          (listing) =>
            listing?._id &&
            !viewedIds.has(String(listing._id))
        );

      // Убираем дубликаты и ограничиваем количество карточек
      const uniqueListings = [
        ...new Map(
          recommendations.map((listing) => [
            String(listing._id),
            listing,
          ])
        ).values(),
      ];

      setRecommendedListings(uniqueListings.slice(0, 5));
    } catch (error) {
      console.error("Ошибка загрузки рекомендаций:", error);

      if (!cancelled) {
        setRecommendedListings([]);
      }
    } finally {
      if (!cancelled) {
        setRecommendationsLoading(false);
      }
    }
  };

  loadRecommendations();

  return () => {
    cancelled = true;
  };
}, [recentListings]);

  const navigate = useNavigate();

  const settings = useSiteSettingsStore(
  (state) => state.settings
  );

  const siteName =
  settings?.siteName?.trim() || "BB";

  // =====================================================
  // КАТЕГОРИИ
  // =====================================================

  const {
    categories,
    fetchCategories,
  } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Иконки стандартных категорий
  const categoryIcons = {
    avto: Car,
    nedvizhimost: HomeIcon,
    elektronika: Smartphone,
    rabota: BriefcaseBusiness,
    zhivotnye: PawPrint,
    odezhda: Shirt,
    "dom-i-sad": Sofa,
    uslugi: Wrench,
  };

  // Цвета стандартных категорий
  const categoryColors = {
    avto: "bg-blue-50 text-blue-600",
    nedvizhimost:
      "bg-emerald-50 text-emerald-600",
    elektronika:
      "bg-violet-50 text-violet-600",
    rabota:
      "bg-amber-50 text-amber-600",
    zhivotnye:
      "bg-pink-50 text-pink-600",
    odezhda:
      "bg-rose-50 text-rose-600",
    "dom-i-sad":
      "bg-orange-50 text-orange-600",
    uslugi:
      "bg-cyan-50 text-cyan-600",
  };

  // Описания стандартных категорий
  const categoryDescriptions = {
    avto:
      "Машины, запчасти и аксессуары",

    nedvizhimost:
      "Квартиры, дома и участки, нежилое",

    elektronika:
      "Телефоны, техника и гаджеты",

    rabota:
      "Вакансии и предложения, подработка",

    zhivotnye:
      "Питомцы и всё для них, питание, уход",

    odezhda:
      "Одежда, обувь и аксессуары",

    "dom-i-sad":
      "Мебель, бытовая техника, ремонт и дача",

    uslugi:
      "Помощь специалистов рядом",
    "v-dar":
      "Всё, что вы готовы отдать в дар",
  };

  // =====================================================
  // ДИНАМИЧЕСКИЕ ГЛАВНЫЕ КАТЕГОРИИ
  // =====================================================

  const featuredCategories = categories
    .filter((category) => !category.parent)
    .map((category) => {
      const Icon =
        categoryIcons[category.slug] || Sofa;

      return {
        ...category,

        title: category.name,

        description:
          categoryDescriptions[category.slug] ||
          "Товары и услуги в этом разделе",

        icon: Icon,

        image:
          category.image ||
          categoryImages[category.slug] ||
          null,

        color:
          categoryColors[category.slug] ||
          "bg-slate-50 text-slate-600",
      };
    });

  // =====================================================
  // ОБЪЯВЛЕНИЯ
  // =====================================================

  const {
    listings,
    fetchListings,
    clearCategory,
    search,
    category,
    priceFrom,
    priceTo,
    condition,
    sellerType,
    city,
    totalPages,
  } = useListingStore();

 useEffect(() => {
  clearCategory();
}, [clearCategory]);

useEffect(() => {
  fetchListings(page, {
    category: "",
  });
}, [
  page,
  search,
  city,
  priceFrom,
  priceTo,
  condition,
  sellerType,
  fetchListings,
]);


    
return (
  <MainLayout>
    

<Helmet>
  <title>
    {`Главная | ${siteName} доска объявлений`}
  </title>

  <meta
    name="description"
    content={`Покупайте и продавайте товары быстро и безопасно. Объявления, авто, недвижимость и услуги на ${siteName}.`}
  />
</Helmet>
<div className="w-full max-w-full min-w-0 overflow-x-hidden">
    {/* Фирменный первый экран BB */}
    



<section className="bb-hero relative isolate mt-2 mb-5 overflow-hidden rounded-3xl text-white shadow-2xl shadow-blue-950/30 sm:rounded-4xl">

  {/* Фоновое освещение */}
  <div className="pointer-events-none absolute inset-0 -z-20 bg-[#031238]" />
  <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_72%_38%,#075be0_0%,#082e7d_27%,transparent_56%),radial-gradient(ellipse_at_24%_100%,#153ec1_0%,transparent_42%),linear-gradient(120deg,#03102f_0%,#071c4c_52%,#08265f_100%)]" />

  {/* Неоновые световые пятна */}
  <div className="pointer-events-none absolute -right-24 top-0 -z-10 h-105 w-105 rounded-full bg-blue-500/25 blur-[110px]" />
  <div className="pointer-events-none absolute bottom-45 left-[15%] -z-10 h-90 w-125 rounded-full bg-blue-600/35 blur-[100px]" />
  <div className="pointer-events-none absolute right-[25%] top-[35%] -z-10 h-48 w-48 rounded-full bg-cyan-400/20 blur-[80px]" />

  {/* Тонкая технологичная сетка */}
  <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.13] " 
  style={{
  backgroundImage: `
    linear-gradient(rgba(89,166,255,0.35) 1px, transparent 1px),
    linear-gradient(90deg, rgba(89,166,255,0.35) 1px, transparent 1px)
  `,
  backgroundSize: "64px 64px",
}} />

  {/* Внутренняя рамка */}
  <div className="pointer-events-none absolute inset-px -z-10 rounded-[27px] border border-blue-400/25 sm:rounded-[35px]" />

  
<div className="relative grid min-h-0 items-center gap-2 px-4 py-5 sm:gap-4 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-3 lg:px-8 lg:py-5 xl:px-10 xl:py-4">


    {/* ЛЕВАЯ ЧАСТЬ */}
    <div className="relative z-10 mx-auto w-full max-w-165 lg:mx-0 lg:-translate-y-2">

      <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-teal-400/50 bg-[#001c3c]/70 px-4 py-2.5 text-[11px] font-extrabold tracking-wide text-teal-300 shadow-[0_0_24px_rgba(0,220,190,0.06)] backdrop-blur-md sm:text-sm">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
        </span>
        ТВОЯ ТЕРРИТОРИЯ ВЫГОДНЫХ ПОКУПОК
      </div>

      <h1 className="max-w-172.5 text-[clamp(2.7rem,5vw,5.4rem)] font-black leading-[0.99] tracking-[-0.055em] text-white">
        Ищи своё.
        <span className="mt-2 block bg-linear-to-r from-[#a6f5ff] via-[#53d7ff] to-[#48a5ff] bg-clip-text pb-2 text-transparent">
          Находи больше.
        </span>
      </h1>

      <p className="mt-6 max-w-150 text-[15px] leading-[1.8] text-blue-100/90 sm:text-lg">
        Покупайте выгодно, продавайте легко и находите то, что нужно.
        Тысячи возможностей для новых находок вместе с {siteName}.
      </p>

      {/* КНОПКИ */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">

        <button
          type="button"
          onClick={() =>
            document.getElementById("fresh-listings")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
          className="bb-hero-primary group inline-flex min-h-10 items-center justify-center gap-4 rounded-full px-8 py-4 text-lg font-black text-[#06183d] transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06183d] sm:min-w-50"
        >
          Смотреть
          <ArrowRight
            size={25}
            strokeWidth={2.5}
            className="transition-transform duration-300 group-hover:translate-x-1.5"
          />
        </button>

        <button
          type="button"
          onClick={() => navigate("/create-listing")}
          className="inline-flex min-h-10 items-center justify-center gap-3 rounded-full border-2 border-[#159bff] bg-[#071e48]/65 px-7 py-4 text-base font-bold text-white shadow-[inset_0_0_25px_rgba(0,114,255,0.08)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-blue-500/20 hover:shadow-[0_0_30px_rgba(0,145,255,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 sm:min-w-70 sm:text-lg"
        >
          <Plus size={29} strokeWidth={2.5} />
          Подать объявление
        </button>

      </div>

      {/* ПРЕИМУЩЕСТВА */}
      <div className="mt-10 flex flex-wrap gap-x-6 gap-y-4 border-t border-white/10 pt-6 sm:gap-x-8">

        <div className="flex items-center gap-3">
          <ShieldCheck size={42} strokeWidth={2} className="shrink-0 text-emerald-400" />
          <span className="max-w-26.25 text-sm font-medium leading-6 text-blue-50">
            Общение
            <br />
            напрямую
          </span>
        </div>

        <div className="flex items-center gap-3">
          <MapPin size={42} strokeWidth={2} className="shrink-0 text-amber-400" />
          <span className="max-w-26.25 text-sm font-medium leading-6 text-blue-50">
            По всей
            <br />
            Беларуси
          </span>
        </div>

        <div className="flex items-center gap-3">
          <MessageCircle size={42} strokeWidth={2} className="shrink-0 text-sky-400" />
          <span className="max-w-25 text-sm font-medium leading-6 text-blue-50">
            Удобный
            <br />
            чат
          </span>
        </div>

      </div>
    </div>

    
{/* ПРАВАЯ ЧАСТЬ — КОМПАКТНАЯ СЦЕНА BB */}
<div className="relative mx-auto mt-5 hidden w-full min-w-0 max-w-102.5 lg:mt-0 lg:block lg:max-w-97.5 lg:-translate-y-2 xl:max-w-105">

  {/* Мягкое свечение за карточкой */}
  <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/25 blur-[65px]" />

  {/* Декоративные световые пятна */}
  <div className="pointer-events-none absolute -right-2 top-10 h-20 w-20 rounded-full bg-cyan-400/20 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-2 left-2 h-24 w-24 rounded-full bg-violet-500/20 blur-3xl" />

  {/* Карточка */}
  <div className="relative overflow-hidden rounded-[26px] border border-blue-300/30 bg-linear-to-br from-[#102c66]/95 via-[#091c46]/95 to-[#071333]/95 p-4 shadow-[0_24px_65px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:rounded-[30px] sm:p-5">

    {/* Декоративная сетка */}
    <div className="pointer-events-none absolute inset-0 opacity-[0.08] "
    style={{
  backgroundImage: `
    linear-gradient(rgba(147,197,253,0.5) 1px, transparent 1px),
    linear-gradient(90deg, rgba(147,197,253,0.5) 1px, transparent 1px)
  `,
  backgroundSize: "28px 28px",
}} />

    <div className="relative">

      {/* Заголовок */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            <p className="text-[10px] font-extrabold tracking-[0.18em] text-cyan-300 sm:text-xs">
              BB MARKETPLACE
            </p>
          </div>

          <h2 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
            Твоя следующая находка
          </h2>

          <p className="mt-1 text-xs leading-5 text-blue-100/70 sm:text-sm">
            Всё нужное — в одном месте
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-200/20 bg-linear-to-br from-amber-300 to-orange-500 text-2xl text-amber-950 shadow-[0_8px_25px_rgba(251,191,36,0.2)] sm:h-14 sm:w-14 sm:text-3xl">
          ★
        </div>
      </div>

{/* Компактные категории — 2 ряда с горизонтальным скроллом */}
<div
  className="
    mt-3 grid
    grid-flow-col grid-rows-4
    auto-cols-[minmax(220px,1fr)]
    gap-2
    overflow-x-auto overflow-y-hidden
    pb-2
    snap-x snap-mandatory
    scrollbar-thin
    [scrollbar-color:rgba(148,163,184,0.35)_transparent]
  "
>
  {featuredCategories.map((item) => {
    const Icon = item.icon;

    return (
      <button
        key={item.slug}
        type="button"
        onClick={() => navigate(`/category/${item.slug}`)}
        className="
          group flex min-w-0 items-center gap-2
          snap-start overflow-hidden rounded-xl
          border border-white/10
          bg-white/4.5 p-2 text-left
          transition-all duration-300
          hover:border-blue-300/40
          hover:bg-white/9
          active:scale-[0.98]
        "
      >
        {/* Миниатюра */}
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-white/10">
          {item.image ? (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="
                h-full w-full object-cover
                transition-transform duration-300
                group-hover:scale-110
              "
            />
          ) : (
            <div
              className={`
                flex h-full w-full items-center justify-center
                ${item.color}
              `}
            >
              <Icon size={20} />
            </div>
          )}
        </div>

        {/* Текст */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-white">
            {item.title}
          </p>

          <p className="mt-0.5 truncate text-[10px] text-blue-100/60">
            {item.description}
          </p>
        </div>

        <ArrowRight
          size={14}
          className="
            shrink-0 text-white/35
            transition-all duration-300
            group-hover:translate-x-0.5
            group-hover:text-blue-300
          "
        />
      </button>
    );
  })}
</div>

      {/* Нижняя плашка */}
      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-blue-300/20 bg-blue-400/8 p-3 sm:p-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
          <ShieldCheck size={22} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-extrabold text-white sm:text-sm">
            Просто найти. Легко договориться.
          </p>
          <p className="mt-1 text-[10px] text-blue-100/65 sm:text-xs">
            Товары и услуги на одной площадке
          </p>
        </div>
      </div>

    </div>
  </div>

  {/* Маленький декоративный акцент */}
  <div className="pointer-events-none absolute -right-2 top-[18%] text-2xl text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)] sm:-right-3 sm:text-3xl">
    ✦
  </div>

  <div className="pointer-events-none absolute -bottom-3 left-[12%] text-xl text-blue-300 drop-shadow-[0_0_12px_rgba(96,165,250,0.7)]">
    ✧
  </div>

</div>
  </div>
</section>



       {/* Популярные категории */}

<section className="mt-8">

  <div className="mb-5 flex items-end justify-between gap-3 px-1">
    <div>
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
        ✦ ПОПУЛЯРНЫЕ РАЗДЕЛЫ
      </span>

      <h2
        className="
          mt-1
          text-2xl
          md:text-3xl
          font-bold
          text-slate-800
        "
      >
        Что ищут сегодня
      </h2>
    </div>
  </div>

  <div
    className="
      grid
      grid-cols-2
      sm:grid-cols-4
      gap-3
      lg:gap-4
    "
  >
    {featuredCategories.map((item) => {
      const Icon = item.icon;

      return (
        <button
          key={item.title}
          onClick={() => navigate(`/category/${item.slug}`)}
          type="button"
          className="
            group
            overflow-hidden
            rounded-2xl
            border
            border-slate-100
            bg-white
            text-left
            shadow-sm
            transition-all
            duration-300
            hover:-translate-y-1
            hover:shadow-lg
          "
        >
          {/* ФОТО */}

          <div
            className="
              relative
              h-36
              w-full
              overflow-hidden
              bg-slate-100
            "
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="
                  absolute
                  inset-0
                  block
                  h-full
                  w-full
                  max-w-none
                  object-cover
                  object-center
                  transition-transform
                  duration-500
                  group-hover:scale-110
                "
              />
            ) : (
              <div
                className="
                  absolute
                  inset-0
                  flex
                  items-center
                  justify-center
                  bg-linear-to-br
                  from-slate-200
                  to-slate-300
                "
              >
                <Icon
                  size={54}
                  className="text-slate-500"
                />
              </div>
            )}

            {/* Затемнение фотографии */}

            <div
              className="
                absolute
                inset-0
                bg-linear-to-t
                from-black/45
                via-black/5
                to-transparent
                pointer-events-none
              "
            />

            {/* Иконка категории */}

            <div
              className={`
                absolute
                bottom-3
                left-3
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                ${item.color}
                shadow-lg
                ring-2
                ring-white/80
                transition-transform
                duration-300
                group-hover:scale-110
              `}
            >
              <Icon size={20} />
            </div>

            {/* Стрелка */}

            <div
              className="
                absolute
                right-3
                top-3
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-xl
                bg-white/15
                text-white
                backdrop-blur-md
                transition-all
                duration-300
                group-hover:bg-white/25
              "
            >
              <ArrowRight
                size={17}
                className="
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              />
            </div>
          </div>

          {/* ТЕКСТ */}

          <div className="p-4 sm:p-5">
            <h3
              className="
                font-bold
                text-slate-800
                transition-colors
                group-hover:text-blue-600
              "
            >
              {item.title}
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-slate-500
              "
            >
              {item.description}
            </p>
          </div>
        </button>
      );
    })}
  </div>

</section>
{/* Продавайте на BB */}

<section className="
  mt-6
  relative
  overflow-hidden
  rounded-3xl
  bg-linear-to-r
  from-blue-600
  via-indigo-600
  to-violet-600
  p-6
  md:p-8
  text-white
">

  {/* декоративные круги */}

  <div className="
    absolute
    -right-20
    -top-20
    w-64
    h-64
    rounded-full
    bg-white/10
    blur-2xl
  "/>

  <div className="
    absolute
    -left-16
    -bottom-24
    w-56
    h-56
    rounded-full
    bg-blue-300/20
    blur-2xl
  "/>


  <div className="
    relative
    z-10
    flex
    flex-col
    md:flex-row
    items-start
    md:items-center
    justify-between
    gap-6
  ">

    <div>

      <div className="
        inline-flex
        items-center
        gap-2
        rounded-full
        bg-white/15
        px-3
        py-1
        text-xs
        font-semibold
        backdrop-blur
      ">
        <Plus size={14} />
        Для продавцов
      </div>


      <h2 className="
        mt-3
        text-2xl
        md:text-3xl
        font-extrabold
      ">
        Есть что продать?
      </h2>


      <p className="
        mt-2
        max-w-xl
        text-sm
        md:text-base
        text-blue-100
      ">
        Разместите объявление на {siteName} и найдите покупателя
        рядом с вами.
      </p>

    </div>


    <button
      type="button"
      onClick={() => navigate("/create-listing")}
      className="
        shrink-0
        inline-flex
        items-center
        justify-center
        gap-2
        rounded-xl
        bg-white
        px-5
        py-3
        font-bold
        text-blue-600
        shadow-lg
        hover:bg-blue-50
        hover:scale-105
        transition
      "
    >
      Разместить объявление
      <ArrowRight size={18} />
    </button>

  </div>

</section>
 <Suspense fallback={<div>Загрузка...</div>}>
      <CategoriesBar />
    </Suspense>

    <div className="
      rounded-[1.75rem]
      border border-slate-200/70
      bg-linear-to-b from-slate-50 to-white
      p-3 sm:p-4
      lg:p-5
    ">


      <div className="flex flex-col lg:flex-row gap-8">


        <div className="hidden lg:block lg:w-1/4">
          <FilterSidebar />
        </div>


        <section id="fresh-listings" className="w-full scroll-mt-24">


          <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Не пропустите</span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Свежие объявления
              </h2>
              <p className="mt-1 text-sm text-slate-500">Интересные предложения уже ждут вас</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-semibold text-blue-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Новые находки каждый день
            </span>
          </div>



          <div className="lg:hidden mb-6">
            <FilterSidebar />
          </div>



          <div className="
            grid
            grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            xl:grid-cols-4
            gap-5
          ">

            {listings.map((listing,index)=>(
              <ListingCard
                key={listing._id}
                listing={listing}
                priority={index===0}
              />
            ))}

          </div>



          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">

              {[...Array(totalPages)].map((_,index)=>(
                <button
                  key={index}
                  onClick={()=>setPage(index+1)}
                  className={`
                    px-4
                    py-2
                    rounded-xl
                    border
                    transition
                    ${
                      page===index+1
                      ?
                      "bg-blue-600 text-white shadow-lg"
                      :
                      "bg-white hover:bg-gray-100"
                    }
                  `}
                >
                  {index+1}
                </button>
              ))}

            </div>
          )}


        </section>

      </div>

    </div>

    
{/* РАНЕЕ ВЫ СМОТРЕЛИ */}
{recentListings.length > 0 && (
  <section className="mt-10 mb-8">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
      <div>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          ВАША ИСТОРИЯ
        </span>

        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Вы смотрели ранее
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Объявления, которые привлекли ваше внимание
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          localStorage.removeItem("bb_recently_viewed");
          setRecentListings([]);
        }}
        className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-red-600"
      >
        Очистить историю
      </button>
    </div>

    <div className="
            grid
            grid-cols-1
            sm:grid-cols-3
            md:grid-cols-4
            xl:grid-cols-5
            gap-5
          ">
      {recentListings.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={listing}
        />
      ))}
    </div>
  </section>
)}

{/* ВАС МОЖЕТ ЗАИНТЕРЕСОВАТЬ */}
{(recommendationsLoading || recommendedListings.length > 0) && (
  <section className="mt-10 mb-10">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
      <div>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
          <span className="h-2 w-2 rounded-full bg-violet-500" />
          ПОДБОРКА ДЛЯ ВАС
        </span>

        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Вас может заинтересовать
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Другие интересные объявления из просмотренных вами категорий
        </p>
      </div>

      <span className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
        <span className="h-2 w-2 rounded-full bg-violet-500" />
        Подобрано для вас
      </span>
    </div>

    {recommendationsLoading ? (
      <div className="grid
            grid-cols-1
            sm:grid-cols-3
            md:grid-cols-4
            xl:grid-cols-5
            gap-5">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white"
          >
            <div className="h-44 bg-slate-200" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-4 w-1/2 rounded bg-slate-100" />
              <div className="h-5 w-1/3 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="grid
            grid-cols-1
            sm:grid-cols-3
            md:grid-cols-4
            xl:grid-cols-5
            gap-5">
        {recommendedListings.map((listing) => (
          <ListingCard
            key={listing._id}
            listing={listing}
          />
        ))}
      </div>
    )}
  </section>
)}


</div>
  </MainLayout>
);
}