// import { useEffect, useState, useRef } from "react";
// import {
//   createListing,
//   getListingById,
//   updateListing,
// } from "../../api/listingApi";
// import { useNavigate, useParams, Link } from "react-router-dom";
// import { useCategoryStore } from "../../store/categoryStore";
// import MainLayout from "../../layouts/MainLayout";
// import { useAuthStore } from "../../store/authStore";
// import { regions } from "../../data/regions";
// import { Helmet } from "react-helmet-async";
// import { categoryCharacteristics } from "../../data/categoryCharacteristics";
// import { carData } from "../../data/carData";
// import { truckData } from "../../data/truckData";
// import { motoData } from "../../data/motoData";
// import { phoneData } from "../../data/phoneData";
// import { tabletData } from "../../data/tabletData";
// import { laptopData } from "../../data/laptopData";
// import { photoVideoData } from "../../data/photoVideoData";
// import { tvData } from "../../data/tvData";
// import { computerData } from "../../data/computerData";
// import { audioData } from "../../data/audioData";
// import { homeApplianceData } from "../../data/homeApplianceData";


// export default function CreateListing() {

//   const { id } = useParams();
//   const isEditing = Boolean(id);


//   const navigate = useNavigate();
//   const user = useAuthStore((s) => s.user);
//   const { categories, fetchCategories } = useCategoryStore();
//   useEffect(() => {
//   if (user?.isBlocked) {
//     navigate("/profile"); 
//   }
// }, [user]);

//   const [form, setForm] = useState({
//     title: "",
//     description: "",
//     price: "",
//     region: "",
//     city: "",
//     category: "",
//     condition: "used",
//     sellerType: "private",
//     showPhone: true,
//     allowChat: true

//   });

//  const [characteristics, setCharacteristics] = useState({});

//  const [isFree, setIsFree] = useState(false);

// const selectedCategory = categories.find(
//   (cat) => String(cat._id) === String(form.category)
// );

// const characteristicConfig = selectedCategory?.slug
//   ? categoryCharacteristics[selectedCategory.slug]
//   : null;

// const hasCharacteristics = Boolean(characteristicConfig);
// const sectionIndexes = {
//   title: 0,
//   category: 1,
//   characteristics: 2,
//   condition: hasCharacteristics ? 3 : 2,
//   description: hasCharacteristics ? 4 : 3,
//   photos: hasCharacteristics ? 5 : 4,
//   price: hasCharacteristics ? 6 : 5,
//   location: hasCharacteristics ? 7 : 6,
//   seller: hasCharacteristics ? 8 : 7,
//   contact: hasCharacteristics ? 9 : 8,
// };
// // =====================================================
// // АВТОМОБИЛИ / ГРУЗОВИКИ
// // =====================================================

// const vehicleFieldMap = {
//   "passenger-cars": {
//     brand: "brand",
//     model: "model",
//     data: carData,
//   },

//   trucks: {
//     brand: "brand",
//     model: "model",
//     data: truckData,
//   },

//   motorcycles: {
//     brand: "brand",
//     model: "model",
//     data: motoData,
//   },

//   phones: {
//     brand: "brand",
//     model: "model",
//     data: phoneData,
//   },

//   tablets: {
//   brand: "brand",
//   model: "model",
//   data: tabletData,
//   },

//   laptops: {
//   brand: "brand",
//   model: "model",
//   data: laptopData,
//   },

//   tv: {
//   brand: "brand",
//   model: "model",
//   data: tvData,
//   },

//   computers: {
//   brand: "brand",
//   model: "model",
//   data: computerData ,
//   },

//    "auto-accessories": {
//     brand: "carBrand",
//     model: "carModel",
//     data: carData,
//   },
// };

// const isHomeApplianceCategory =
//   selectedCategory?.slug === "home-appliances";

// const selectedApplianceType =
//   characteristics.applianceType || "";

// const selectedApplianceBrand =
//   characteristics.brand || "";

// const applianceTypeData =
//   isHomeApplianceCategory
//     ? homeApplianceData[selectedApplianceType] || {}
//     : {};

// const applianceBrands =
//   isHomeApplianceCategory
//     ? Object.keys(applianceTypeData)
//     : [];

// const applianceModels =
//   isHomeApplianceCategory &&
//   selectedApplianceBrand
//     ? applianceTypeData[selectedApplianceBrand] || []
//     : [];

// const isPhotoVideoCategory =
//   selectedCategory?.slug === "photo-video";

// const selectedPhotoVideoType =
//   characteristics.photoVideoType || "";

// const selectedPhotoVideoBrand =
//   characteristics.brand || "";

// const photoVideoBrands =
//   selectedPhotoVideoType
//     ? Object.keys(
//         photoVideoData[selectedPhotoVideoType] || {}
//       )
//     : [];

// const photoVideoModels =
//   selectedPhotoVideoType && selectedPhotoVideoBrand
//     ? photoVideoData[selectedPhotoVideoType]?.[
//         selectedPhotoVideoBrand
//       ] || []
//     : [];

// const vehicleFields =
//   vehicleFieldMap[selectedCategory?.slug];

// const isAudioCategory =
//   selectedCategory?.slug === "audio";

// const selectedAudioType =
//   characteristics.audioType || "";

// const selectedAudioBrand =
//   characteristics.brand || "";

// const audioTypeData =
//   isAudioCategory
//     ? audioData[selectedAudioType] || {}
//     : {};

// const audioBrands =
//   isAudioCategory
//     ? Object.keys(audioTypeData)
//     : [];

// const audioModels =
//   isAudioCategory &&
//   selectedAudioBrand
//     ? audioTypeData[selectedAudioBrand] || []
//     : [];
// // =====================================================
// // ЗАПЧАСТИ
// // =====================================================

// const isPartsCategory =
//   selectedCategory?.slug === "auto-parts";

// const partsVehicleData = {
//   passenger: carData,
//   truck: truckData,
// };

// const selectedVehicleType =
//   characteristics.vehicleType || "";

// const vehicleData =
//   partsVehicleData[selectedVehicleType] || {};

// const selectedPartsBrand =
//   characteristics.carBrand || "";

// const partsModels =
//   selectedPartsBrand
//     ? vehicleData[selectedPartsBrand] || []
//     : [];


// // =====================================================
// // ОБЫЧНЫЕ АВТОКАТЕГОРИИ
// // =====================================================

// const selectedVehicleBrand = vehicleFields
//   ? characteristics[vehicleFields.brand] || ""
//   : "";

// const vehicleModels =
//   vehicleFields && selectedVehicleBrand
//     ? vehicleFields.data[selectedVehicleBrand] || []
//     : [];


// const [loading, setLoading] = useState(false);
//   const [uploading, setUploading] = useState(false);

//   const [region, setRegion] = useState("");
//   const [city, setCity] = useState("");

//   const [images, setImages] = useState([]);
//   const [previews, setPreviews] = useState([]);

//   const [existingImages, setExistingImages] = useState([]);
//   const [loadingListing, setLoadingListing] = useState(false);

//   const [noPhotos, setNoPhotos] = useState(false);

//   const [activeStep, setActiveStep] = useState(1);

//   const [showCategoryModal, setShowCategoryModal] = useState(false);

//   const [categoryPath, setCategoryPath] = useState([]);   
  
  

//   const stepRefs = useRef([]);

// const setStepRef = (index) => (element) => {
//   stepRefs.current[index] = element;
// };

//   const [loadingImage, setLoadingImage] = useState(null);

// const MAX_IMAGES = 5;

// const handleImageSelect = (e) => {
//   const file = e.target.files?.[0];

//   // Разрешаем повторно выбрать тот же файл.
//   e.target.value = "";

//   if (!file) return;

//   if (existingImages.length + images.length >= MAX_IMAGES) {
//     alert("Можно добавить не более 5 фотографий.");
//     return;
//   }

//   if (!file.type.startsWith("image/")) {
//     alert("Выберите файл изображения.");
//     return;
//   }

//   setNoPhotos(false);
//   setImages((prev) => [...prev, file]);

//   setPreviews((prev) => [
//     ...prev,
//     {
//       file,
//       url: URL.createObjectURL(file),
//     },
//   ]);
// };


// const sectionNumbers = {
//   title: 1,
//   category: 2,
//   characteristics: 3,
//   condition: hasCharacteristics ? 4 : 3,
//   description: hasCharacteristics ? 5 : 4,
//   photos: hasCharacteristics ? 6 : 5,
//   price: hasCharacteristics ? 7 : 6,
//   location: hasCharacteristics ? 8 : 7,
//   seller: hasCharacteristics ? 9 : 8,
//   contact: hasCharacteristics ? 10 : 9,
// };

// const removeImage = (index) => {
//   setImages((prev) => prev.filter((_, i) => i !== index));

//   setPreviews((prev) => {
//     const preview = prev[index];

//     if (preview?.url) {
//       URL.revokeObjectURL(preview.url);
//     }

//     return prev.filter((_, i) => i !== index);
//   });
// };

// const removeExistingImage = (index) => {
//   setExistingImages((prev) =>
//     prev.filter((_, i) => i !== index)
//   );
// };

// const previewsRef = useRef([]);

// useEffect(() => {
//   previewsRef.current = previews;
// }, [previews]);

// useEffect(() => {
//   return () => {
//     previewsRef.current.forEach((preview) => {
//       URL.revokeObjectURL(preview.url);
//     });
//   };
// }, []);

//   useEffect(() => {
//     fetchCategories();
//   }, []);

// useEffect(() => {
//   if (!isEditing) return;

//   let cancelled = false;

//   const loadListing = async () => {
//     setLoadingListing(true);

//     try {
//       const response = await getListingById(id);
//       const listing = response.data?.listing ?? response.data;

//       if (!listing || cancelled) return;

//       const categoryId =
//         typeof listing.category === "object"
//           ? listing.category?._id
//           : listing.category;

//       const price = Number(listing.price ?? 0);

//       let loadedCharacteristics = listing.characteristics ?? {};

//       if (typeof loadedCharacteristics === "string") {
//         try {
//           loadedCharacteristics = JSON.parse(loadedCharacteristics);
//         } catch {
//           loadedCharacteristics = {};
//         }
//       }

//       setForm({
//         title: listing.title ?? "",
//         description: listing.description ?? "",
//         price: String(price),
//         region: listing.region ?? "",
//         city: listing.city ?? "",
//         category: categoryId ? String(categoryId) : "",
//         condition: listing.condition ?? "used",
//         sellerType: listing.sellerType ?? "private",
//         showPhone: listing.showPhone !== false,
//         allowChat: listing.allowChat !== false,
//       });

//       setRegion(listing.region ?? "");
//       setCity(listing.city ?? "");
//       setCharacteristics(loadedCharacteristics);
//       setIsFree(price === 0);

//       setExistingImages(
//         Array.isArray(listing.images) ? listing.images : []
//       );

//       setImages([]);
//       setPreviews([]);
//       setNoPhotos(false);
//     } catch (error) {
//       console.error("Ошибка загрузки объявления:", error);

//       if (!cancelled) {
//         alert(
//           error?.response?.data?.message ||
//             "Не удалось загрузить объявление для редактирования."
//         );

//         navigate("/profile");
//       }
//     } finally {
//       if (!cancelled) {
//         setLoadingListing(false);
//       }
//     }
//   };

//   loadListing();

//   return () => {
//     cancelled = true;
//   };
// }, [id, isEditing, navigate]);
  

//   const handleChange = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value
//     });
//   };

// const handleCharacteristicChange = (e) => {
//   const { name, value } = e.target;

//   setCharacteristics((prev) => {
//     const updated = {
//       ...prev,
//       [name]: value,
//     };

//     if (
//   isHomeApplianceCategory &&
//   name === "applianceType"
// ) {
//   updated.brand = "";
//   updated.model = "";
// }

// if (
//   isHomeApplianceCategory &&
//   name === "brand"
// ) {
//   updated.model = "";
// }

//     // =========================================
//     // ЗАПЧАСТИ
//     // =========================================

//     // Поменяли Легковой / Грузовой
//     if (
//       isPartsCategory &&
//       name === "vehicleType"
//     ) {
//       updated.carBrand = "";
//       updated.carModel = "";
//     }

//     // Поменяли марку
//     if (
//       isPartsCategory &&
//       name === "carBrand"
//     ) {
//       updated.carModel = "";
//     }

//     // =========================================
//     // АВТО / ГРУЗОВИКИ / АКСЕССУАРЫ
//     // =========================================

//     if (
//   vehicleFields &&
//   name === vehicleFields.brand
// ) {
//   updated[vehicleFields.model] = "";
// }

// // =========================================
// // ФОТО И ВИДЕО
// // =========================================

// if (
//   isPhotoVideoCategory &&
//   name === "photoVideoType"
// ) {
//   updated.brand = "";
//   updated.model = "";
// }

// if (
//   isPhotoVideoCategory &&
//   name === "brand"
// ) {
//   updated.model = "";
// }
// // =========================================
// //Аудио
// // =========================================

// if (
//   isAudioCategory &&
//   name === "audioType"
// ) {
//   updated.brand = "";
//   updated.model = "";
// }

// if (
//   isAudioCategory &&
//   name === "brand"
// ) {
//   updated.model = "";
// }

//     return updated;
//   });
// };

//   const getParentId = (category) => {
//   if (!category?.parent) return null;

//   if (typeof category.parent === "object") {
//     return category.parent._id;
//   }

//   return category.parent;
// };

// const rootCategories = categories.filter(
//   (cat) => !getParentId(cat)
// );

// const getSubcategories = (parentId) => {
//   return categories.filter(
//     (cat) => getParentId(cat) === parentId
//   );
// };

// const openCategory = (category) => {
//   const subcategories = getSubcategories(category._id);

//   if (subcategories.length > 0) {
//     setCategoryPath((prev) => [...prev, category]);
//     return;
//   }

//   setForm((prev) => ({
//     ...prev,
//     category: category._id,
//   }));

//   // Сбрасываем характеристики старой категории
//   setCharacteristics({});

//   setShowCategoryModal(false);
//   setCategoryPath([]);
// };

// const goBackCategory = () => {
//   setCategoryPath((prev) => prev.slice(0, -1));
// };

// const closeCategoryModal = () => {
//   setShowCategoryModal(false);
//   setCategoryPath([]);
// };

// const submit = async (e) => {
//   e.preventDefault();

//   if (!user?.phone) {
//     alert(
//       "Перед публикацией объявления укажите номер телефона в профиле."
//     );
//     return;
//   }

//   if (!form.showPhone && !form.allowChat) {
//     alert("Выберите хотя бы один способ связи с продавцом.");
//     return;
//   }

//   if (!form.title.trim()) {
//     alert("Введите название объявления.");
//     return;
//   }

//   if (!form.category) {
//     alert("Выберите категорию.");
//     return;
//   }

//   if (characteristicConfig) {
//   const missingField = characteristicConfig.fields.find((field) => {
//     if (!field.required) return false;

//     const value = characteristics[field.name];

//     return (
//       value === undefined ||
//       value === null ||
//       String(value).trim() === ""
//     );
//   });

//   if (missingField) {
//     alert(`Заполните обязательное поле: ${missingField.label}.`);
//     return;
//   }
// }

//   if (!form.description.trim()) {
//     alert("Введите описание объявления.");
//     return;
//   }

//   if (form.price === "" || Number(form.price) < 0) {
//     alert("Укажите корректную цену.");
//     return;
//   }

//   if (!region || !city) {
//     alert("Выберите область и город.");
//     return;
//   }

//   const totalImages = existingImages.length + images.length;

//   if (isEditing && totalImages === 0) {
//     alert("Оставьте хотя бы одну фотографию объявления.");
//     return;
//   }

//   if (totalImages > MAX_IMAGES) {
//     alert("Можно использовать не более 5 фотографий.");
//     return;
//   }

//   setLoading(true);

//   try {
//     const formData = new FormData();

//     formData.append("title", form.title.trim());
//     formData.append("description", form.description.trim());
//     formData.append(
//       "price",
//       isFree ? "0" : String(Number(form.price))
//     );
//     formData.append("region", region);
//     formData.append("city", city);
//     formData.append("category", form.category);
//     formData.append("condition", form.condition || "used");
//     formData.append("sellerType", form.sellerType || "private");
//     formData.append("showPhone", String(form.showPhone));
//     formData.append("allowChat", String(form.allowChat));

//     formData.append(
//       "characteristics",
//       JSON.stringify(characteristics)
//     );

//     // Передаём оставшиеся старые фотографии только при редактировании.
//     if (isEditing) {
//       formData.append(
//         "existingImages",
//         JSON.stringify(existingImages)
//       );
//     }

//     // Новые фотографии сервер загрузит отдельно.
//     images.forEach((file) => {
//       formData.append("images", file);
//     });

//     if (isEditing) {
//       await updateListing(id, formData);

//       alert(
//         "Изменения сохранены. Объявление отправлено на повторную модерацию."
//       );

//       navigate("/profile");
//     } else {
//       await createListing(formData);
//       navigate("/");
//     }
//   } catch (error) {
//     console.error(
//       isEditing
//         ? "Ошибка редактирования объявления:"
//         : "Ошибка создания объявления:",
//       error
//     );

//     alert(
//       error?.response?.data?.message ||
//         (isEditing
//           ? "Не удалось сохранить изменения. Попробуйте ещё раз."
//           : "Не удалось создать объявление. Попробуйте ещё раз.")
//     );
//   } finally {
//     setLoading(false);
//   }
// };

// const availableCities =
//   region === "Все города"
//     ? Object.values(regions).flat()
//     : region
//       ? regions[region] || []
//       : [];

//   const steps = [
//   "Название объявления",
//   "Категория",

//   ...(characteristicConfig
//     ? [characteristicConfig.title]
//     : []),

//   "Состояние и продавец",
//   "Описание",
//   "Фотографии",
//   "Цена",
//   "Местоположение",
//   "Информация о продавце",
//   "Способы связи",
// ];

// const isStepCompleted = (step) => {
//   // Если характеристики есть — шаг 3 это характеристики
//   if (characteristicConfig) {
//     switch (step) {
//       case 1:
//         return form.title.trim().length > 0;

//       case 2:
//         return !!form.category;

//       case 3:
//         // Если есть характеристики — проверяем их
//         return characteristicConfig.fields
//           .filter((field) => field.required)
//           .every((field) => {
//             const value = characteristics[field.name];

//             return (
//               value !== undefined &&
//               value !== null &&
//               String(value).trim() !== ""
//             );
//           });

//       case 4:
//         return !!form.condition && !!form.sellerType;

//       case 5:
//         return form.description.trim().length > 0;

//       case 6:
//         return (
//           existingImages.length + images.length > 0 ||
//           (!isEditing && noPhotos)
//               );

//       case 7:
//         return form.price !== "" && Number(form.price) >= 0;

//       case 8:
//         return !!region && !!city;

//       case 9:
//         return !!user?.name && !!user?.phone;

//       case 10:
//         return form.showPhone || form.allowChat;

//       default:
//         return false;
//     }
//   }

//   // Если у категории нет характеристик — всего 9 шагов
//   switch (step) {
//     case 1:
//       return form.title.trim().length > 0;

//     case 2:
//       return !!form.category;

//     case 3:
//       return !!form.condition && !!form.sellerType;

//     case 4:
//       return form.description.trim().length > 0;

//     case 5:
//       return (
//         existingImages.length + images.length > 0 ||
//             (!isEditing && noPhotos)
//             );

//     case 6:
//       return form.price !== "" && Number(form.price) >= 0;

//     case 7:
//       return !!region && !!city;

//     case 8:
//       return !!user?.name && !!user?.phone;

//     case 9:
//       return form.showPhone || form.allowChat;

//     default:
//       return false;
//   }
// };
// useEffect(() => {
//   const observers = [];

//   stepRefs.current.forEach((element, index) => {
//     if (!element) return;

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setActiveStep(index + 1);
//         }
//       },
//       {
//         rootMargin: "-20% 0px -60% 0px",
//         threshold: 0,
//       }
//     );

//     observer.observe(element);
//     observers.push(observer);
//   });

//   return () => {
//     observers.forEach((observer) => observer.disconnect());
//   };
// }, [hasCharacteristics, characteristicConfig]);

// if (loadingListing) {
//   return (
//     <MainLayout>
//       <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
//         <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
//         <p className="text-gray-600">
//           Загружаем объявление для редактирования...
//         </p>
//       </div>
//     </MainLayout>
//   );
// }


//   return (
//   <MainLayout>
//    <Helmet>
//   <title>
//     {isEditing
//       ? `Редактировать объявление | ${user?.name ?? "BB"}`
//       : `Подать объявление | ${user?.name ?? "BB"}`}
//   </title>

//   <meta
//     name="description"
//     content={
//       isEditing
//         ? "Редактирование объявления на BB."
//         : `Объявление подает пользователь: ${user?.name ?? ""}`
//     }
//   />
// </Helmet>
//     <div className="min-h-screen bg-[#f4f7fc]">
//   <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
//     <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
//     <div className="absolute top-162.5 -right-40 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
//   </div>

//       {/* Верхняя часть */}
//       <div className="bg-white border-b">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          
  

//           <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
//             <button
//               type="button"
//               onClick={() => navigate("/")}
//               className="hover:text-blue-600 transition"
//             >
//               Главная
//             </button>

//             <span>›</span>

//             <span className="text-gray-900">
//               {isEditing ? "Редактирование объявления" : "Новое объявление"}
//             </span>
//           </div>

//           <div className="flex items-center justify-between gap-4">
//             <div>
//               <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
//   {isEditing ? "Редактировать объявление" : "Подать объявление"}
// </h1>

// <p className="mt-2 text-gray-500">
//   {isEditing
//     ? "Измените данные объявления и сохраните результат."
//     : "Заполните информацию о товаре или услуге — это займёт всего несколько минут"}
// </p>
//             </div>

//             <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-blue-50 items-center justify-center">
//               <span className="text-3xl">📦</span>
//             </div>
//           </div>

//         </div>
//       </div>

//       {/* Форма + прогресс */}
// <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

//   <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 items-start">

//     {/* ================= ФОРМА ================= */}

//     <form
//       onSubmit={submit}
//       className="space-y-5 min-w-0"
//     >

//           {/* 1. НАЗВАНИЕ */}
//           <section 
//           ref={setStepRef(sectionIndexes.title)}
//           className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.title}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold text-gray-900">
//                     Название объявления
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Коротко и понятно опишите, что вы продаёте
//                   </p>
//                 </div>

//               </div>

//               <input
//                 name="title"
//                 value={form.title}
//                 onChange={handleChange}
//                 placeholder="Например: iPhone 15 Pro 256GB"
//                 maxLength={50}
//                 required
//                 className="
//                   w-full
//                   h-14
//                   px-4
//                   rounded-2xl
//                   border
//                   border-gray-200
//                   bg-gray-50
//                   text-gray-900
//                   placeholder:text-gray-400
//                   outline-none
//                   transition
//                   focus:bg-white
//                   focus:border-blue-500
//                   focus:ring-4
//                   focus:ring-blue-500/10
//                 "
//               />

//               <div className="flex justify-between mt-2 px-1">
//                 <span className="text-xs text-gray-400">
//                   Хорошее название повышает количество просмотров
//                 </span>

//                 <span className="text-xs text-gray-400">
//                   {form.title.length}/50
//                 </span>
//               </div>

//             </div>
//           </section>


//           {/* 2. КАТЕГОРИЯ */}
//           <section 
//           ref={setStepRef(sectionIndexes.category)}
//           className="group min-w-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)] transition-shadow duration-300 hover:shadow-[0_10px_32px_rgba(15,23,42,0.07)]">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.category}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold">
//                     Категория
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Выберите категорию, которая лучше всего подходит вашему товару
//                   </p>
//                 </div>

//               </div>

//               <button
//   type="button"
//   onClick={() => setShowCategoryModal(true)}
//   className="
//     w-full
//     min-h-14
//     px-4
//     rounded-2xl
//     border
//     border-gray-200
//     bg-gray-50
//     outline-none
//     cursor-pointer
//     transition
//     text-left
//     flex
//     items-center
//     justify-between
//     gap-3
//     hover:bg-white
//     hover:border-blue-400
//     focus:border-blue-500
//     focus:ring-4
//     focus:ring-blue-500/10
//   "
// >
//   <span
//     className={
//       selectedCategory
//         ? "text-gray-900 font-medium"
//         : "text-gray-400"
//     }
//   >
//     {selectedCategory
//       ? selectedCategory.name
//       : "Выберите категорию"}
//   </span>

//   <span className="text-gray-400 text-xl">
//     ›
//   </span>
// </button>

//             </div>
//           </section>
  
//   {/* =====================================================
//     ХАРАКТЕРИСТИКИ
// ===================================================== */}

// {characteristicConfig && (
//   <section
//     ref={setStepRef(sectionIndexes.characteristics)}
//     className="
//       bg-white
//       border
//       border-gray-200
//       rounded-3xl
//       shadow-sm
//     "
//   >
//     <div className="p-5 sm:p-7">

//       <div className="flex items-start gap-4 mb-6">

//         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//           {sectionNumbers.characteristics}
//         </div>

//         <div>
//           <h2 className="text-lg font-bold text-gray-900">
//             {characteristicConfig.title}
//           </h2>

//           <p className="text-sm text-gray-500 mt-1">
//             Укажите основные характеристики
//           </p>
//         </div>

//       </div>

//       <div className="grid sm:grid-cols-2 gap-5">

//        {characteristicConfig?.fields.map((field) => {

//   // =========================================
//   // БЫТОВАЯ ТЕХНИКА
//   // =========================================

//   const isHomeApplianceType =
//     isHomeApplianceCategory &&
//     field.name === "applianceType";

//   const isHomeApplianceBrand =
//     isHomeApplianceCategory &&
//     field.name === "brand";

//   const isHomeApplianceModel =
//     isHomeApplianceCategory &&
//     field.name === "model";


//   // =========================================
//   // ФОТО И ВИДЕО
//   // =========================================

//   const isPhotoVideoType =
//     isPhotoVideoCategory &&
//     field.name === "photoVideoType";

//   const isPhotoVideoBrand =
//     isPhotoVideoCategory &&
//     field.name === "brand";

//   const isPhotoVideoModel =
//     isPhotoVideoCategory &&
//     field.name === "model";


//   // =========================================
//   // АУДИО
//   // =========================================

//   const isAudioType =
//     isAudioCategory &&
//     field.name === "audioType";

//   const isAudioBrand =
//     isAudioCategory &&
//     field.name === "brand";

//   const isAudioModel =
//     isAudioCategory &&
//     field.name === "model";


//   // =========================================
//   // ЗАПЧАСТИ
//   // =========================================

//   const isPartsBrand =
//     isPartsCategory &&
//     field.name === "carBrand";

//   const isPartsModel =
//     isPartsCategory &&
//     field.name === "carModel";


//   // =========================================
//   // ОБЫЧНЫЕ АВТО / ТЕЛЕФОНЫ / ПЛАНШЕТЫ
//   // =========================================

//   const isVehicleBrand =
//     !isHomeApplianceCategory &&
//     !isPhotoVideoCategory &&
//     !isAudioCategory &&
//     vehicleFields &&
//     field.name === vehicleFields.brand;

//   const isVehicleModel =
//     !isHomeApplianceCategory &&
//     !isPhotoVideoCategory &&
//     !isAudioCategory &&
//     vehicleFields &&
//     field.name === vehicleFields.model;


//   let options = field.options || [];

//  // =========================================
// // БЫТОВАЯ ТЕХНИКА
// // =========================================

// if (isHomeApplianceType) {
//   options = Object.keys(homeApplianceData);
// }

// if (isHomeApplianceBrand) {
//   options = applianceBrands;
// }

// if (isHomeApplianceModel) {
//   options = applianceModels;
// }


// // =========================================
// // ФОТО И ВИДЕО
// // =========================================

// if (isPhotoVideoType) {
//   options = Object.keys(photoVideoData);
// }

// if (isPhotoVideoBrand) {
//   options = photoVideoBrands;
// }

// if (isPhotoVideoModel) {
//   options = photoVideoModels;
// }


// // =========================================
// // АУДИО
// // =========================================

// if (isAudioType) {
//   options = Object.keys(audioData);
// }

// if (isAudioBrand) {
//   options = audioBrands;
// }

// if (isAudioModel) {
//   options = audioModels;
// }

// // =========================================
// // ЗАПЧАСТИ
// // =========================================

// if (isPartsBrand) {
//   options = Object.keys(vehicleData);
// }

// if (isPartsModel) {
//   options = partsModels;
// }


// // =========================================
// // ОБЫЧНЫЕ КАТЕГОРИИ
// // =========================================

// if (isVehicleBrand) {
//   options = Object.keys(vehicleFields.data);
// }

// if (isVehicleModel) {
//   options = vehicleModels;
// }
//   const isDisabled =
//   // Запчасти
//   (isPartsBrand && !selectedVehicleType) ||
//   (isPartsModel && !selectedPartsBrand) ||

//   // Обычные категории
//   (isVehicleModel && !selectedVehicleBrand) ||

//   // Фото / видео
//   (isPhotoVideoBrand && !selectedPhotoVideoType) ||
//   (isPhotoVideoModel && !selectedPhotoVideoBrand) ||

//   // Аудио
//   (isAudioBrand && !selectedAudioType) ||
//   (isAudioModel && !selectedAudioBrand) ||

//   // Бытовая техника
//   (isHomeApplianceBrand && !selectedApplianceType) ||
//   (isHomeApplianceModel && !selectedApplianceBrand);
  

//   return (
//     <div key={field.name}>
//       <label className="block mb-2 font-medium text-gray-700">
//         {field.label}
//         {field.required && (
//           <span className="text-red-500 ml-1">*</span>
//         )}
//       </label>

//       {field.type === "select" ? (
//         <select
//           name={field.name}
//           value={characteristics[field.name] || ""}
//           onChange={handleCharacteristicChange}
//           disabled={isDisabled}
//           className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white"
//         >
//           <option value="">
//   {isPartsBrand && !selectedVehicleType
//     ? "Сначала выберите тип автомобиля"

//     : isPartsModel && !selectedPartsBrand
//     ? "Сначала выберите марку"

//     : isVehicleModel && !selectedVehicleBrand
//     ? "Сначала выберите марку"

//     : isPhotoVideoBrand && !selectedPhotoVideoType
//     ? "Сначала выберите тип техники"

//     : isPhotoVideoModel && !selectedPhotoVideoBrand
//     ? "Сначала выберите бренд"

//     : isAudioBrand && !selectedAudioType
//     ? "Сначала выберите тип техники"

//     : isAudioModel && !selectedAudioBrand
//     ? "Сначала выберите бренд"

//     : isHomeApplianceBrand && !selectedApplianceType
//     ? "Сначала выберите тип техники"

//     : isHomeApplianceModel && !selectedApplianceBrand
//     ? "Сначала выберите бренд"

//     : `Выберите ${field.label.toLowerCase()}`}
// </option>

//           {options.map((option) => {
//             const optionValue =
//               typeof option === "object"
//                 ? option.value
//                 : option;

//             const optionLabel =
//               typeof option === "object"
//                 ? option.label
//                 : option;

//             return (
//               <option
//                 key={optionValue}
//                 value={optionValue}
//               >
//                 {optionLabel}
//               </option>
//             );
//           })}
//         </select>
//       ) : (
//         <input
//           type={field.type || "text"}
//           name={field.name}
//           value={characteristics[field.name] || ""}
//           onChange={handleCharacteristicChange}
//           placeholder={field.placeholder || ""}
//           className="w-full border border-gray-300 rounded-xl px-4 py-3"
//         />
//       )}
//     </div>
//   );
// })}

//       </div>

//     </div>
//   </section>
// )}
//           {/* 4. СОСТОЯНИЕ И ПРОДАВЕЦ */}
// <section 
// ref={setStepRef(sectionIndexes.condition)}
// className="bg-white border border-gray-200 rounded-3xl shadow-sm">
//   <div className="p-5 sm:p-7">

//     <div className="flex items-start gap-4 mb-6">

//       <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//         {sectionNumbers.condition}
//       </div>

//       <div>
//         <h2 className="text-lg font-bold text-gray-900">
//           Состояние и продавец
//         </h2>

//         <p className="text-sm text-gray-500 mt-1">
//           Укажите состояние товара и тип продавца
//         </p>
//       </div>

//     </div>

//     <div className="grid sm:grid-cols-2 gap-5">

//       {/* СОСТОЯНИЕ */}
//       <div>
//         <label className="block text-sm font-medium text-gray-700 mb-2">
//           Состояние товара
//         </label>

//         <select
//           name="condition"
//           value={form.condition}
//           onChange={handleChange}
//           required
//           className="
//             w-full
//             h-14
//             px-4
//             rounded-2xl
//             border
//             border-gray-200
//             bg-gray-50
//             outline-none
//             cursor-pointer
//             transition
//             focus:bg-white
//             focus:border-blue-500
//             focus:ring-4
//             focus:ring-blue-500/10
//           "
//         >
//           <option value="used">
//             Б/у
//           </option>

//           <option value="new">
//             Новое
//           </option>
//         </select>
//       </div>

//       {/* ТИП ПРОДАВЦА */}
//       <div>
//         <label className="block text-sm font-medium text-gray-700 mb-2">
//           Продавец
//         </label>

//         <select
//           name="sellerType"
//           value={form.sellerType}
//           onChange={handleChange}
//           required
//           className="
//             w-full
//             h-14
//             px-4
//             rounded-2xl
//             border
//             border-gray-200
//             bg-gray-50
//             outline-none
//             cursor-pointer
//             transition
//             focus:bg-white
//             focus:border-blue-500
//             focus:ring-4
//             focus:ring-blue-500/10
//           "
//         >
//           <option value="private">
//             Частное лицо
//           </option>

//           <option value="company">
//             Компания
//           </option>
//         </select>
//       </div>

//     </div>

//   </div>
// </section>


//           {/* 5. ОПИСАНИЕ */}
//           <section 
//           ref={setStepRef(sectionIndexes.description)}
//           className="bg-white border border-gray-200 rounded-3xl shadow-sm">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.description}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold">
//                     Описание
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Расскажите о состоянии, характеристиках и особенностях товара
//                   </p>
//                 </div>

//               </div>

//               <textarea
//                 name="description"
//                 value={form.description}
//                 onChange={handleChange}
//                 rows={8}
//                 maxLength={4000}
//                 required
//                 placeholder="Например: продаю в отличном состоянии, использовался аккуратно..."
//                 className="
//                   w-full
//                   p-4
//                   rounded-2xl
//                   border
//                   border-gray-200
//                   bg-gray-50
//                   resize-none
//                   outline-none
//                   transition
//                   focus:bg-white
//                   focus:border-blue-500
//                   focus:ring-4
//                   focus:ring-blue-500/10
//                 "
//               />

//               <div className="flex justify-between mt-2 px-1">
//                 <span className="text-xs text-gray-400">
//                   Чем подробнее описание, тем больше доверия покупателей
//                 </span>

//                 <span className="text-xs text-gray-400">
//                   {form.description.length}/4000
//                 </span>
//               </div>

//             </div>
//           </section>


//           {/* 6. ФОТО */}
//           <section 
//           ref={setStepRef(sectionIndexes.photos)}
//           className="bg-white border border-gray-200 rounded-3xl shadow-sm">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.photos}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold">
//                     Фотографии
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Добавьте до 5 фотографий. Первое фото будет главным.
//                   </p>
//                 </div>

//               </div>


              
// <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
//   {/* Уже загруженные фотографии */}
//   {existingImages.map((image, index) => {
//     const imageUrl =
//       typeof image === "string" ? image : image?.url;

//     return (
//       <div
//         key={`existing-${imageUrl || index}`}
//         className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 group"
//       >
//         <img
//           src={imageUrl}
//           alt={`Фотография ${index + 1}`}
//           className="w-full h-full object-cover"
//         />

//         {index === 0 && (
//           <span className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold">
//             ГЛАВНОЕ
//           </span>
//         )}

//         <button
//           type="button"
//           onClick={() => removeExistingImage(index)}
//           aria-label="Удалить фотографию"
//           className="absolute top-2 right-2 w-8 h-8 rounded-xl bg-black/60 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition hover:bg-red-500"
//         >
//           ×
//         </button>
//       </div>
//     );
//   })}

//   {/* Новые фотографии */}
//   {previews.map((preview, index) => {
//     const isMain = existingImages.length === 0 && index === 0;

//     return (
//       <div
//         key={preview.url}
//         className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 group"
//       >
//         <img
//           src={preview.url}
//           alt={`Новое фото ${index + 1}`}
//           className="w-full h-full object-cover"
//         />

//         {isMain && (
//           <span className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold">
//             ГЛАВНОЕ
//           </span>
//         )}

//         <button
//           type="button"
//           onClick={() => removeImage(index)}
//           aria-label="Удалить фотографию"
//           className="absolute top-2 right-2 w-8 h-8 rounded-xl bg-black/60 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition hover:bg-red-500"
//         >
//           ×
//         </button>
//       </div>
//     );
//   })}

//   {/* Пустые ячейки для добавления фото */}
//   {Array.from({
//     length: Math.max(
//       0,
//       MAX_IMAGES - existingImages.length - previews.length
//     ),
//   }).map((_, index) => (
//     <label
//       key={`empty-${index}`}
//       className="aspect-square rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50/50 flex flex-col items-center justify-center cursor-pointer gap-2 transition"
//     >
//       <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-2xl text-gray-400">
//         +
//       </div>

//       <span className="text-xs font-medium text-gray-500">
//         Добавить
//       </span>

//       <input
//         type="file"
//         accept="image/*"
//         className="hidden"
//         onChange={handleImageSelect}
//       />
//     </label>
//   ))}
// </div>

//               {!isEditing && (
//   <div className="mt-4 flex justify-center">
//     <button
//       type="button"
//       onClick={() => {
//   setNoPhotos((prev) => {
//     const next = !prev;

//     if (next) {
//       previewsRef.current.forEach((preview) => {
//         URL.revokeObjectURL(preview.url);
//       });

//       previewsRef.current = [];
//       setImages([]);
//       setPreviews([]);
//     }

//     return next;
//   });
// }}
//       className={`
//         inline-flex items-center gap-2 px-4 h-11 rounded-xl
//         border-2 border-dashed transition-all duration-200
//         text-sm font-medium
//         ${
//           noPhotos
//             ? "border-blue-500 bg-blue-50 text-blue-600"
//             : "border-gray-300 bg-gray-50 text-gray-500 hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-600"
//         }
//       `}
//     >
//       <span
//         className={`
//           w-6 h-6 rounded-lg flex items-center justify-center text-sm
//           ${
//             noPhotos
//               ? "bg-blue-100 text-blue-600"
//               : "bg-gray-100 text-gray-400"
//           }
//         `}
//       >
//         ✓
//       </span>

//       {noPhotos
//         ? "Без фотографий выбрано"
//         : "Добавить без фотографий"}
//     </button>
//   </div>
// )}


//               <div className="
//                 mt-5
//                 flex
//                 items-start
//                 gap-3
//                 rounded-2xl
//                 bg-blue-50
//                 border
//                 border-blue-100
//                 p-4
//               ">

//                 <span className="text-lg">
//                   💡
//                 </span>

//                 <p className="text-sm text-blue-800">
//                   Используйте качественные фотографии товара.
//                   Хорошие фото заметно увеличивают интерес покупателей.
//                 </p>

//               </div>

//             </div>
//           </section>

// {/* 7. ЦЕНА */}
// <section
//   ref={setStepRef(sectionIndexes.price)}
//   className="bg-white border border-gray-200 rounded-3xl shadow-sm"
// >
//   <div className="p-5 sm:p-7">

//     <div className="flex items-start gap-4 mb-6">

//       <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//         {sectionNumbers.price}
//       </div>

//       <div>
//         <h2 className="text-lg font-bold">
//           Цена
//         </h2>

//         <p className="text-sm text-gray-500 mt-1">
//           Укажите стоимость товара
//         </p>
//       </div>

//     </div>

//     {/* Переключатель Бесплатно */}
//     <label
//       className="
//         flex
//         items-center
//         justify-between
//         gap-4
//         mb-5
//         p-4
//         rounded-2xl
//         border
//         border-gray-200
//         bg-gray-50
//         cursor-pointer
//         transition
//         hover:bg-gray-100
//       "
//     >
//       <div>
//         <div className="font-semibold text-gray-900">
//           Бесплатно
//         </div>

//         <div className="text-sm text-gray-500 mt-0.5">
//           Отдать товар бесплатно
//         </div>
//       </div>

//       <input
//         type="checkbox"
//         checked={isFree}
//         onChange={(e) => {
//           const checked = e.target.checked;

//           setIsFree(checked);

//           if (checked) {
//             setForm((prev) => ({
//               ...prev,
//               price: "0",
//             }));
//           } else {
//             setForm((prev) => ({
//               ...prev,
//               price: "",
//             }));
//           }
//         }}
//         className="
//           h-5
//           w-5
//           rounded
//           border-gray-300
//           text-blue-600
//           focus:ring-blue-500
//         "
//       />
//     </label>

//     {/* Цена */}
//     {!isFree && (
//       <div className="relative">

//         <input
//           name="price"
//           value={form.price}
//           onChange={handleChange}
//           placeholder="0"
//           type="number"
//           min="0"
//           required={!isFree}
//           className="
//             w-full
//             h-16
//             px-5
//             pr-20
//             rounded-2xl
//             border
//             border-gray-200
//             bg-gray-50
//             text-2xl
//             font-bold
//             outline-none
//             transition
//             focus:bg-white
//             focus:border-blue-500
//             focus:ring-4
//             focus:ring-blue-500/10
//           "
//         />

//         <span
//           className="
//             absolute
//             right-5
//             top-1/2
//             -translate-y-1/2
//             font-semibold
//             text-gray-400
//           "
//         >
//           BYN
//         </span>

//       </div>
//     )}

//     {/* Сообщение вместо цены */}
//     {isFree && (
//       <div
//         className="
//           h-16
//           flex
//           items-center
//           justify-center
//           rounded-2xl
//           border
//           border-green-200
//           bg-green-50
//           text-green-700
//           text-xl
//           font-bold
//         "
//       >
//         Бесплатно
//       </div>
//     )}

//   </div>
// </section>



//           {/* 8. МЕСТОПОЛОЖЕНИЕ */}
//           <section 
//           ref={setStepRef(sectionIndexes.location)}
//           className="bg-white border border-gray-200 rounded-3xl shadow-sm">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.location}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold">
//                     Местоположение
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Где находится товар?
//                   </p>
//                 </div>

//               </div>


//               <div className="grid sm:grid-cols-2 gap-4">

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Область
//                   </label>

//                   <select
//                     value={region}
//                     onChange={(e) => {
//   const nextRegion = e.target.value;

//   setRegion(nextRegion);
//   setCity("");

//   setForm((prev) => ({
//     ...prev,
//     region: nextRegion,
//     city: "",
//   }));
// }}
//                     required
//                     className="
//                       w-full
//                       h-14
//                       px-4
//                       rounded-2xl
//                       border
//                       border-gray-200
//                       bg-gray-50
//                       outline-none
//                       transition
//                       focus:bg-white
//                       focus:border-blue-500
//                       focus:ring-4
//                       focus:ring-blue-500/10
//                     "
//                   >
//                     <option value="">
//                       Выберите область
//                     </option>

//                     {Object.keys(regions).map((regionName) => (
//                       <option
//                         key={regionName}
//                         value={regionName}
//                       >
//                         {regionName}
//                       </option>
//                     ))}
//                   </select>
//                 </div>


//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Город
//                   </label>

//                   <select
//                     value={city}
//                     onChange={(e) => {
//   const nextCity = e.target.value;

//   setCity(nextCity);

//   setForm((prev) => ({
//     ...prev,
//     city: nextCity,
//   }));
// }}
//                     disabled={!region}
//                     required
//                     className="
//                       w-full
//                       h-14
//                       px-4
//                       rounded-2xl
//                       border
//                       border-gray-200
//                       bg-gray-50
//                       outline-none
//                       transition
//                       disabled:opacity-50
//                       disabled:cursor-not-allowed
//                       focus:bg-white
//                       focus:border-blue-500
//                       focus:ring-4
//                       focus:ring-blue-500/10
//                     "
//                   >
//                     <option value="">
//                       {region
//                         ? "Выберите город"
//                         : "Сначала выберите область"}
//                     </option>

//                     {availableCities.map((cityName) => (
//                       <option
//                         key={cityName}
//                         value={cityName}
//                       >
//                         {cityName}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//               </div>

//             </div>
//           </section>


//           {/* 9. ПРОДАВЕЦ */}
//           <section 
//           ref={setStepRef(sectionIndexes.seller)}
//           className="bg-white border border-gray-200 rounded-3xl shadow-sm">
//             <div className="p-5 sm:p-7">

//               <div className="flex items-start gap-4 mb-6">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//                   {sectionNumbers.seller}
//                 </div>

//                 <div>
//                   <h2 className="text-lg font-bold">
//                     Информация о продавце
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Эти данные будут отображаться в объявлении
//                   </p>
//                 </div>

//               </div>


//               <div className="grid sm:grid-cols-2 gap-4">

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Имя
//                   </label>

//                   <div className="
//                     h-14
//                     px-4
//                     rounded-2xl
//                     border
//                     border-gray-200
//                     bg-gray-50
//                     flex
//                     items-center
//                     text-gray-700
//                   ">
//                     {user?.name || "Не указано"}
//                   </div>
//                 </div>


//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Телефон
//                   </label>

//                   <div className="
//                     h-14
//                     px-4
//                     rounded-2xl
//                     border
//                     border-gray-200
//                     bg-gray-50
//                     flex
//                     items-center
//                     text-gray-700
//                   ">
//                     {user?.phone || "Не указан"}
//                   </div>

//                   {!user?.phone && (
//                     <p className="text-xs text-red-500 mt-2">
//                       Добавьте номер телефона в профиле.
//                     </p>
//                   )}
//                 </div>

//               </div>

//             </div>
//           </section>

//       {/* 10. СПОСОБЫ СВЯЗИ */}
// <section
//   ref={setStepRef(sectionIndexes.contact)}
//   className="bg-white border border-gray-200 rounded-3xl shadow-sm"
// >
//   <div className="p-5 sm:p-7">

//     <div className="flex items-start gap-4 mb-6">

//       <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20">
//         {sectionNumbers.contact}
//       </div>

//       <div>
//         <h2 className="text-lg font-bold text-gray-900">
//           Способы связи
//         </h2>

//         <p className="text-sm text-gray-500 mt-1">
//           Выберите, как покупатели смогут связаться с вами
//         </p>
//       </div>

//     </div>

//     <div className="space-y-3">

//       {/* ТЕЛЕФОН */}
//       <label
//         className={`
//           flex
//           items-center
//           justify-between
//           gap-4
//           p-4
//           rounded-2xl
//           border
//           cursor-pointer
//           transition-all
//           ${
//             form.showPhone
//               ? "border-blue-500 bg-blue-50"
//               : "border-gray-200 bg-gray-50 hover:border-gray-300"
//           }
//         `}
//       >

//         <div className="flex items-center gap-4">

//           <div
//             className={`
//               w-11
//               h-11
//               shrink-0
//               rounded-xl
//               flex
//               items-center
//               justify-center
//               text-xl
//               ${
//                 form.showPhone
//                   ? "bg-blue-100"
//                   : "bg-white"
//               }
//             `}
//           >
//             ☎️
//           </div>

//           <div>
//             <div className="font-semibold text-gray-900">
//               Показывать телефон
//             </div>

//             <div className="text-sm text-gray-500 mt-0.5">
//               Покупатели смогут увидеть ваш номер телефона
//             </div>
//           </div>

//         </div>

//         <input
//           type="checkbox"
//           checked={form.showPhone}
//           onChange={(e) =>
//             setForm((prev) => ({
//               ...prev,
//               showPhone: e.target.checked,
//             }))
//           }
//           className="
//             w-5
//             h-5
//             shrink-0
//             accent-blue-600
//             cursor-pointer
//           "
//         />

//       </label>


//       {/* ЧАТ */}
//       <label
//         className={`
//           flex
//           items-center
//           justify-between
//           gap-4
//           p-4
//           rounded-2xl
//           border
//           cursor-pointer
//           transition-all
//           ${
//             form.allowChat
//               ? "border-blue-500 bg-blue-50"
//               : "border-gray-200 bg-gray-50 hover:border-gray-300"
//           }
//         `}
//       >

//         <div className="flex items-center gap-4">

//           <div
//             className={`
//               w-11
//               h-11
//               shrink-0
//               rounded-xl
//               flex
//               items-center
//               justify-center
//               text-xl
//               ${
//                 form.allowChat
//                   ? "bg-blue-100"
//                   : "bg-white"
//               }
//             `}
//           >
//             💬
//           </div>

//           <div>
//             <div className="font-semibold text-gray-900">
//               Разрешить написать
//             </div>

//             <div className="text-sm text-gray-500 mt-0.5">
//               Покупатели смогут написать вам через чат
//             </div>
//           </div>

//         </div>

//         <input
//           type="checkbox"
//           checked={form.allowChat}
//           onChange={(e) =>
//             setForm((prev) => ({
//               ...prev,
//               allowChat: e.target.checked,
//             }))
//           }
//           className="
//             w-5
//             h-5
//             shrink-0
//             accent-blue-600
//             cursor-pointer
//           "
//         />

//       </label>

//     </div>


//     {/* ПОДСКАЗКА */}
//     <div
//       className="
//         mt-4
//         flex
//         items-start
//         gap-3
//         rounded-2xl
//         bg-gray-50
//         border
//         border-gray-100
//         p-4
//       "
//     >
//       <span className="text-lg">
//         💡
//       </span>

//       <p className="text-sm text-gray-600">
//         Можно выбрать оба способа связи одновременно.
//         Если хотите получать сообщения только через сайт,
//         отключите показ телефона.
//       </p>
//     </div>


//     {/* ОШИБКА */}
//     {!form.showPhone && !form.allowChat && (
//       <div
//         className="
//           mt-4
//           rounded-2xl
//           bg-red-50
//           border
//           border-red-100
//           p-4
//           text-sm
//           text-red-600
//         "
//       >
//         Выберите хотя бы один способ связи с покупателями.
//       </div>
//     )}

//   </div>
// </section>    


//           {/* ПОДСКАЗКА */}
// <div
//   className="
//     bg-linear-to-r
//     from-blue-600
//     to-indigo-600
//     rounded-3xl
//     p-6
//     text-white
//     shadow-xl
//     shadow-blue-500/20
//   "
// >
//   <div className="flex gap-4">
//     <div
//       className="
//         shrink-0
//         w-11
//         h-11
//         rounded-2xl
//         bg-white/15
//         flex
//         items-center
//         justify-center
//         text-xl
//       "
//     >
//       ✨
//     </div>

//     <div>
//       <h3 className="font-bold text-lg">
//         Почти готово!
//       </h3>

//       <p className="text-sm text-blue-100 mt-1 leading-relaxed">
//         Проверьте название, цену, фотографии и местоположение
//         перед публикацией. После отправки объявление появится
//         на проверке.
//       </p>
//     </div>
//   </div>
// </div>

// {/* КНОПКА */}
// <div className="bottom-4 z-20">
//   <button
//     type="submit"
//     disabled={loading || !user?.phone}
//     className="
//   group relative flex h-14 w-full items-center justify-center gap-3
//   overflow-hidden rounded-2xl
//   bg-linear-to-r from-blue-600 via-blue-600 to-indigo-600
//   text-base font-bold text-white
//   shadow-xl shadow-blue-600/20
//   transition duration-300
//   hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-blue-600/25
//   active:translate-y-0
//   disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none
//   sm:h-16 sm:text-lg
// "
//   >
//     {loading ? (
//   <>
//     <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
//     {isEditing ? "Сохранение..." : "Публикация..."}
//   </>
// ) : (
//   <>
//     <span className="text-2xl transition-transform duration-300 group-hover:scale-125">
//       {isEditing ? "✓" : "+"}
//     </span>
//     {isEditing ? "Сохранить изменения" : "Подать объявление"}
//   </>
// )}
//   </button>
// </div>

// <p className="text-center text-xs text-gray-400 pb-4">
//   Публикуя объявление, вы соглашаетесь с условиями 
//   <Link 
//         to="/terms"
//         className=" hover:text-gray-300 transition ml-2"
//       >
//         Пользовательского соглашения.
//       </Link>
  
// </p>

//         </form>

//         {/* ================= ПРОГРЕСС ================= */}

//       <aside 
//       className="hidden lg:block sticky top-24 self-start">
//   <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">

//     <div className="mb-4">
//       <h3 className="font-bold text-gray-900">
//         Заполнение объявления
//       </h3>

//       <p className="text-xs text-gray-500 mt-1">
//         Шаг {activeStep} из {steps.length}
//       </p>
//     </div>

//     {/* ШАГИ */}

//     <div className="space-y-1">

//       {steps.map((step, index) => {

//         const number = index + 1;

//         const isActive =
//           activeStep === number;

//         const isCompleted = isStepCompleted(number);

//         return (
//           <button
//             key={step}
//             type="button"
//              onClick={() => {
//     const section = stepRefs.current[index];

//     section?.scrollIntoView({
//       behavior: "smooth",
//       block: "start",
//     });

//     setActiveStep(number);
//   }}
//             className={`
//               w-full
//               flex
//               items-center
//               gap-3
//               text-left
//               rounded-xl
//               px-3
//               py-2.5
//               transition-all
//               duration-200
//               min-w-0

//               ${
//                 isActive
//                   ? "bg-blue-50 text-blue-700"
//                   : "hover:bg-gray-50 text-gray-600"
//               }
//             `}
//           >

//             <span
//               className={`
//                 shrink-0
//                 w-7
//                 h-7
//                 rounded-full
//                 flex
//                 items-center
//                 justify-center
//                 border-2
//                 text-xs
//                 font-bold
//                 transition-all

//                 ${
//                   isCompleted
//                     ? "bg-blue-600 border-blue-600 text-white"
//                     : isActive
//                       ? "border-blue-600 text-blue-600"
//                       : "border-gray-300 text-gray-400"
//                 }
//               `}
//             >
//               {isCompleted ? "✓" : number}
//             </span>

//             <span
//               className={`
//                 text-sm
//                 leading-tight
//                 min-w-0

//                 ${
//                   isActive
//                     ? "font-semibold text-blue-700"
//                     : isCompleted
//                       ? "text-gray-700"
//                       : "text-gray-500"
//                 }
//               `}
//             >
//               {step}
//             </span>

//           </button>
//         );
//       })}

//     </div>

//     {/* ПРОГРЕСС */}

//     <div className="mt-4 pt-4 border-t border-gray-100">

//       <div className="flex justify-between text-xs text-gray-500 mb-2">
//         <span>
//           Прогресс
//         </span>

//         <span>
//           {
//   Math.round(
//     (steps.filter((_, index) =>
//       isStepCompleted(index + 1)
//     ).length / steps.length) * 100
//   )
// }%
//         </span>
//       </div>

//       <div className="h-2 overflow-hidden rounded-full bg-slate-100">
//   <div
//     className="h-full rounded-full bg-linear-to-r from-blue-600 to-indigo-500 transition-all duration-500"
//     style={{
//       width: `${
//         (steps.filter((_, index) => isStepCompleted(index + 1)).length /
//           steps.length) * 100
//       }%`,
//     }}
//   />
// </div>

//     </div>

//   </div>
// </aside>
    
// </div>
//       </div>
//     </div>
//     {showCategoryModal && (
//   <div
//     className="
//       fixed
//       inset-0
//       z-50
//       bg-black/50
//       backdrop-blur-sm
//       flex
//       items-center
//       justify-center
//       p-4
//     "
//     onMouseDown={(e) => {
//       if (e.target === e.currentTarget) {
//         closeCategoryModal();
//       }
//     }}
//   >
//     <div
//       className="
//         w-full
//         max-w-2xl
//         max-h-[85vh]
//         bg-white
//         rounded-3xl
//         shadow-2xl
//         overflow-hidden
//         flex
//         flex-col
//       "
//     >

//       {/* HEADER */}
//       <div className="
//         shrink-0
//         px-5
//         sm:px-7
//         py-5
//         border-b
//         border-gray-100
//         flex
//         items-center
//         gap-3
//       ">

//         {/* Назад */}
//         {categoryPath.length > 0 && (
//           <button
//             type="button"
//             onClick={goBackCategory}
//             className="
//               w-10
//               h-10
//               rounded-xl
//               bg-gray-100
//               hover:bg-gray-200
//               flex
//               items-center
//               justify-center
//               text-xl
//               text-gray-600
//               transition
//               shrink-0
//             "
//           >
//             ‹
//           </button>
//         )}

//         <div className="flex-1 min-w-0">
//           <h3 className="text-xl font-bold text-gray-900">
//             {categoryPath.length > 0
//               ? categoryPath[categoryPath.length - 1].name
//               : "Выберите категорию"}
//           </h3>

//           {categoryPath.length > 0 && (
//             <p className="text-sm text-gray-500 mt-1">
//               Выберите подкатегорию
//             </p>
//           )}
//         </div>

//         {/* Закрыть */}
//         <button
//           type="button"
//           onClick={closeCategoryModal}
//           className="
//             w-10
//             h-10
//             rounded-xl
//             bg-gray-100
//             hover:bg-gray-200
//             flex
//             items-center
//             justify-center
//             text-xl
//             text-gray-500
//             transition
//             shrink-0
//           "
//         >
//           ×
//         </button>

//       </div>

//       {/* ХЛЕБНЫЕ КРОШКИ */}
//       {categoryPath.length > 0 && (
//         <div className="
//           px-5
//           sm:px-7
//           pt-4
//           text-sm
//           text-gray-400
//         ">
//           <button
//             type="button"
//             onClick={() => {
//               setCategoryPath([]);
//             }}
//             className="hover:text-blue-600 transition"
//           >
//             Все категории
//           </button>

//           {categoryPath.map((category) => (
//             <span key={category._id}>
//               <span className="mx-2">›</span>
//               <span className="text-gray-600">
//                 {category.name}
//               </span>
//             </span>
//           ))}
//         </div>
//       )}

//       {/* СПИСОК */}
//       <div className="
//         flex-1
//         overflow-y-auto
//         p-5
//         sm:p-7
//       ">

//         {(() => {
//           const currentParent =
//             categoryPath.length > 0
//               ? categoryPath[categoryPath.length - 1]._id
//               : null;

//           const currentCategories =
//             categoryPath.length > 0
//               ? getSubcategories(currentParent)
//               : rootCategories;

//           return (
//             <div className="space-y-2">

//               {currentCategories.map((category) => {

//                 const hasChildren =
//                   getSubcategories(category._id).length > 0;

//                 return (
//                   <button
//                     key={category._id}
//                     type="button"
//                     onClick={() => openCategory(category)}
//                     className="
//                       w-full
//                       min-h-16
//                       px-5
//                       py-3
//                       rounded-2xl
//                       border
//                       border-gray-100
//                       bg-gray-50
//                       hover:bg-blue-50
//                       hover:border-blue-200
//                       transition
//                       flex
//                       items-center
//                       justify-between
//                       text-left
//                       group
//                     "
//                   >

//                     <div className="flex items-center gap-4">

//                       <div className="
//                         w-11
//                         h-11
//                         rounded-xl
//                         bg-white
//                         border
//                         border-gray-100
//                         flex
//                         items-center
//                         justify-center
//                         text-xl
//                         group-hover:bg-blue-100
//                         group-hover:border-blue-200
//                         transition
//                       ">
//                         📦
//                       </div>

//                       <span className="
//                         font-medium
//                         text-gray-800
//                         group-hover:text-blue-700
//                         transition
//                       ">
//                         {category.name}
//                       </span>

//                     </div>

//                     <span className="
//                       text-xl
//                       text-gray-300
//                       group-hover:text-blue-500
//                       transition
//                     ">
//                       {hasChildren ? "›" : "✓"}
//                     </span>

//                   </button>
//                 );
//               })}

//               {currentCategories.length === 0 && (
//                 <div className="
//                   py-12
//                   text-center
//                   text-gray-400
//                 ">
//                   Категории не найдены
//                 </div>
//               )}

//             </div>
//           );
//         })()}

//       </div>

//     </div>
//   </div>
  
// )}
//   </MainLayout>
// );
// }