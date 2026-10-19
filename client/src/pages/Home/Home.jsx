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


const CategoriesBar = lazy(() => import("../../components/categories/CategoriesBar"));
const FilterSidebar = lazy(() => import("../../components/filters/FilterSidebar"));

export default function Home() {
  const [page, setPage] = useState(1);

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
    
{/* Фирменный светлый первый экран BB */}

<section className="relative isolate mt-3 mb-8 overflow-hidden rounded-3xl bg-[#101d3b] text-white shadow-2xl shadow-blue-950/20 sm:rounded-4xl">

  {/* Контрастный фон */}
  <div className="absolute inset-0 -z-10 bg-linear-to-br from-[#101d3b] via-[#142d60] to-[#164bb0]" />
  <div className="absolute -right-20 -top-28 -z-10 h-96 w-96 rounded-full bg-blue-500/30 blur-[90px]" />
  <div className="absolute -bottom-32 left-1/4 -z-10 h-80 w-80 rounded-full bg-indigo-500/25 blur-[90px]" />
  <div className="absolute inset-0 -z-10 opacity-[0.10] [background-image:linear-linear(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] background-size:[32px_32px]" />

  <div className="relative grid items-center gap-6 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1.15fr_.85fr] lg:gap-8 lg:px-10 lg:py-7 xl:px-12 xl:py-8">

    {/* Левая часть */}
    <div className="max-w-2xl">

      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3.5 py-2 text-xs font-bold tracking-wide text-emerald-300 sm:text-sm">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]" />
        ТВОЯ ТЕРРИТОРИЯ ВЫГОДНЫХ ПОКУПОК
      </div>

      <h1 className="max-w-2xl text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[3.65rem]">
        Ищи своё.
        <span className="mt-2 block bg-linear-to-r from-cyan-300 via-sky-300 to-blue-200 bg-clip-text text-transparent">
          Находи больше.
        </span>
      </h1>

      <p className="mt-5 max-w-xl text-sm leading-6 text-blue-100/85 sm:text-base sm:leading-7">
        Покупайте выгодно, продавайте легко и находите то, что нужно.
        Тысячи возможностей для новых находок вместе с {siteName}.
      </p>

      {/* Кнопки */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">

        <button
          type="button"
          onClick={() =>
            document.getElementById("fresh-listings")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
          className="group inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition duration-200 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-300 focus:ring-offset-2 focus:ring-offset-[#142d60] sm:text-base"
        >
          Смотреть объявления
          <ArrowRight
            size={19}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>

        <button
          type="button"
          onClick={() => navigate("/create-listing")}
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white shadow-sm backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-[#142d60] sm:text-base"
        >
          <Plus size={19} />
          Продать на BB
        </button>

      </div>

      {/* Преимущества */}
      <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/15 pt-5 text-xs font-medium text-blue-100 sm:text-sm">

        <span className="inline-flex items-center gap-2">
          <ShieldCheck size={17} className="shrink-0 text-emerald-300" />
          Общение напрямую
        </span>

        <span className="inline-flex items-center gap-2">
          <MapPin size={17} className="shrink-0 text-amber-300" />
          По всей Беларуси
        </span>

        <span className="inline-flex items-center gap-2">
          <MessageCircle size={17} className="shrink-0 text-sky-300" />
          Удобный чат
        </span>

      </div>
    </div>

    {/* Правая часть — яркие карточки */}
    <div className="relative mx-auto hidden w-full max-w-md lg:block">

      <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-blue-400/20 blur-2xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b1731]/75 p-4 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-5">

        <div className="flex items-center justify-between border-b border-white/10 px-1 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
              BB MARKETPLACE
            </p>
            <p className="mt-1.5 text-xl font-extrabold tracking-tight text-white">
              Найди свою находку
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-xl text-slate-950 shadow-lg shadow-amber-400/20">
            ✦
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4">

          {/* Техника */}
          <div className="group relative overflow-hidden rounded-2xl border border-sky-300/20 bg-linear-to-br from-[#174c91] to-[#17346a] p-4 transition duration-200 hover:-translate-y-1 hover:border-sky-300/50 hover:shadow-lg hover:shadow-sky-950/30">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-sky-300/15 blur-xl transition group-hover:bg-sky-300/25" />
            <span className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl">
              📱
            </span>
            <p className="relative font-extrabold text-white">Техника</p>
            <p className="relative mt-1 text-xs text-blue-100/75">Умные покупки</p>
          </div>

          {/* Для дома */}
          <div className="group relative mt-5 overflow-hidden rounded-2xl border border-orange-300/20 bg-linear-to-br from-[#85451d] to-[#542b28] p-4 transition duration-200 hover:-translate-y-1 hover:border-orange-300/50 hover:shadow-lg hover:shadow-orange-950/30">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-orange-300/15 blur-xl" />
            <span className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl">
              🏡
            </span>
            <p className="relative font-extrabold text-white">Для дома</p>
            <p className="relative mt-1 text-xs text-orange-100/75">Создай уют</p>
          </div>

          {/* Для жизни */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-300/20 bg-linear-to-br from-[#126451] to-[#12443f] p-4 transition duration-200 hover:-translate-y-1 hover:border-emerald-300/50 hover:shadow-lg hover:shadow-emerald-950/30">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-emerald-300/15 blur-xl" />
            <span className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl">
              🚲
            </span>
            <p className="relative font-extrabold text-white">Для жизни</p>
            <p className="relative mt-1 text-xs text-emerald-100/75">Нужное рядом</p>
          </div>

          {/* Новые идеи */}
          <div className="group relative mt-5 overflow-hidden rounded-2xl border border-violet-300/20 bg-linear-to-br from-[#603c9a] to-[#38275f] p-4 transition duration-200 hover:-translate-y-1 hover:border-violet-300/50 hover:shadow-lg hover:shadow-violet-950/30">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-violet-300/20 blur-xl" />
            <span className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl">
              ✨
            </span>
            <p className="relative font-extrabold text-white">Новые идеи</p>
            <p className="relative mt-1 text-xs text-violet-100/75">Открой что-то новое</p>
          </div>

        </div>

        {/* Нижний акцент */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-linear-to-r from-blue-500/20 to-indigo-500/10 p-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
            <ShieldCheck size={22} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold text-white">
              Просто найти. Легко договориться.
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-100/70">
              Товары и услуги на одной площадке
            </p>
          </div>
        </div>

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

</div>
  </MainLayout>
);
}