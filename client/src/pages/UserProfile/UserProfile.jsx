import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getUserProfile } from "../../api/userApi";
import ListingCard from "../../components/listing/ListingCard";
import MainLayout from "../../layouts/MainLayout";
import { getSellerRatings } from "../../api/ratingApi";
import { Helmet } from "react-helmet-async";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

export default function UserProfile() {
  const DEFAULT_AVATAR = "/default-avatar.png";
  const { id } = useParams();


  const settings = useSiteSettingsStore(
  (state) => state.settings
  );

  const siteName =
  settings?.siteName?.trim() || "BB";

  const [user, setUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [activeTab, setActiveTab] = useState("listings");

  useEffect(() => {
    loadProfile();
  }, [id]);

  const loadProfile = async () => {
    const { data } =
      await getUserProfile(id);

    setUser(data.user);
    setListings(data.listings);

    const ratingsRes = await getSellerRatings(id);
      setRatings(ratingsRes.data);
  };

  if (!user) {
    return <div>Загрузка...</div>;
  }

  return (
    <MainLayout>
      <Helmet>
        <title>{`Профиль ${user?.name} | ${siteName} Market`}</title>
        <meta
          name="description"
          content={`Профиль ${user?.name} на сервисе ${siteName}.`}
        />
      </Helmet>

      <div className="max-w-7xl mx-auto p-6">

        <div className="bg-white p-6 rounded-2xl mb-6">

          <div className="flex items-center gap-4">

            <img
              src={
                user.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user.name
                )}`
              }
              alt=""
              className="
                w-24
                h-24
                rounded-full
                object-cover
              "
            />

            <div>

              <h1 className="text-3xl font-bold">
                {user.name}
              </h1>
              <div className="flex items-center gap-2 mt-2">

  <span className="text-yellow-500 text-xl">
    ★
  </span>

  <span className="font-semibold">
    {user.rating?.average || 0}
  </span>

  <span className="text-gray-500">
    ({user.rating?.count || 0} отзывов)
  </span>

</div>

              <p className="text-gray-500">
                На сайте с{" "}
                {new Date(
                  user.createdAt
                ).toLocaleDateString("ru-RU")}
              </p>

              <p className="mt-2">
                Объявлений: {listings.length}
              </p>

            </div>

          </div>

        </div>
        <div className="flex gap-3 border-b mb-6">

  <button
    onClick={() => setActiveTab("listings")}
    className={`pb-3 px-4 ${
      activeTab === "listings"
        ? "border-b-2 border-green-600 font-semibold"
        : "text-gray-500"
    }`}
  >
    Объявления
  </button>

  <button
    onClick={() => setActiveTab("ratings")}
    className={`pb-3 px-4 ${
      activeTab === "ratings"
        ? "border-b-2 border-green-600 font-semibold"
        : "text-gray-500"
    }`}
  >
    Отзывы ({ratings.length})
  </button>

</div>

        {activeTab === "listings" && (
  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

          {listings.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
            />
          ))}

        </div>
        )}
        {activeTab === "ratings" && (

  <div className="space-y-4">

    {ratings.length === 0 && (
      <div className="text-gray-500">
        Пока нет отзывов
      </div>
    )}

    {ratings.map((rating) => {
  const buyer = rating?.buyer;

  const buyerAvatar =
    buyer?.avatar || "/default-avatar.png";

  const buyerName =
    buyer?.name || "Удалённый пользователь";

  const stars = Math.max(
    0,
    Math.min(5, Number(rating?.stars) || 0)
  );

  return (
    <div
      key={rating?._id}
      className="bg-white rounded-2xl p-5 border"
    >

      <div className="flex items-center gap-3">

        <img
  src={
    rating?.buyer?.avatar
      ? rating.buyer.avatar
      : DEFAULT_AVATAR
  }
  alt={
    rating?.buyer?.name ||
    "Удалённый пользователь"
  }
  className="w-12 h-12 rounded-full object-cover bg-gray-100"
  loading="lazy"
  onError={(e) => {
    if (e.currentTarget.src.endsWith(DEFAULT_AVATAR)) {
      return;
    }

    e.currentTarget.src = DEFAULT_AVATAR;
  }}
/>

        <div>

          <div className="font-semibold">
            {buyerName}
          </div>

          <div className="text-yellow-500">
            {"★".repeat(stars)}
            {"☆".repeat(5 - stars)}
          </div>

        </div>

      </div>

      {rating?.comment && (
        <div className="mt-4 text-gray-700">
          {rating.comment}
        </div>
      )}

      {rating?.sellerReply?.text && (
        <div className="mt-4 ml-6 border-l-4 border-green-200 pl-4">

          <div className="text-sm font-semibold text-gray-700">
            Ответ продавца
          </div>

          <div className="mt-1 text-gray-600">
            {rating.sellerReply.text}
          </div>

          {rating.sellerReply.updatedAt && (
            <div className="mt-2 text-xs text-gray-400">
              {new Date(
                rating.sellerReply.updatedAt
              ).toLocaleDateString("ru-RU")}
            </div>
          )}

        </div>
      )}

      {rating?.createdAt && (
        <div className="mt-3 text-xs text-gray-600">
          {new Date(
            rating.createdAt
          ).toLocaleDateString("ru-RU")}
        </div>
      )}

    </div>
  );
})}

  </div>

)}

      </div>
      

    </MainLayout>
  );
}